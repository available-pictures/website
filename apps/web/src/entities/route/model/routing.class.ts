import { CONFIG_MAIN_FILE, ConfigBus, ConfigChangedEvent } from "@/shared/config";

import { CATEGORIES, type CategoryValue } from "./category.constants";
import createInformationRoutes, { updateInformationRoutes } from "./information.routes";
import createPrimaryRoutes from "./primary.routes";
import createProjectsRoutes from "./projects.routes";

import type { Route, Routes } from "./routes.model";

type RouteSetter = Record<CategoryValue, () => Route[]>;
type RouteUpdater = () => Route[] | Promise<Route[]>;
type RouteUpdaters = Partial<Record<CategoryValue, RouteUpdater>>;

class RoutingClass {
  #routes: Routes;
  #system: Routes;
  #updaters: RouteUpdaters;

  constructor(setters: Partial<RouteSetter>, updaters: RouteUpdaters, system: Routes = {}) {
    this.#routes = {};
    this.#system = system;
    this.#updaters = updaters;

    for (const category of Object.keys(setters)) {
      this.set(category as CategoryValue, (setters as RouteSetter)[category as CategoryValue]());
    }

    ConfigBus.on(ConfigChangedEvent.type, (detail) => {
      if (!detail.content || detail.filePath !== CONFIG_MAIN_FILE) {
        return;
      }

      for (const category of Object.keys(setters)) {
        this.set(category as CategoryValue, (setters as RouteSetter)[category as CategoryValue]());
      }
    });
  }

  #findAll(system?: boolean): Routes {
    if (system) {
      return { ...this.#routes, ...this.#system };
    }

    return this.#routes;
  }

  #findByCategory(category: CategoryValue, system?: boolean): Route[] {
    if (system) {
      return { ...this.#routes, ...this.#system }[category];
    }

    return this.#routes[category];
  }

  #findByPath(path: string, system?: boolean): Route | null {
    const values = Object.values(system ? { ...this.#routes, ...this.#system } : this.#routes);

    for (const routes of values) {
      const found = routes.find((r) => r.path === path);

      if (found) {
        return found;
      }
    }

    return null;
  }

  public get(): Routes;
  public get(category: CategoryValue, system?: boolean): Route[];
  public get(path: string, system?: boolean): Route | null;
  public get(
    categoryOrPath?: CategoryValue | string,
    system: boolean = false,
  ): Routes | Route[] | Route | null {
    if (categoryOrPath === undefined) {
      return this.#findAll(system);
    }

    if (Object.prototype.hasOwnProperty.call(this.#routes, categoryOrPath)) {
      return this.#findByCategory(categoryOrPath as CategoryValue, system);
    }

    return this.#findByPath(categoryOrPath as string, system);
  }

  public set(category: CategoryValue, routes: Route[]): void {
    if (!routes.length) {
      delete this.#routes[category];
      return;
    }

    this.#routes[category] = routes;
  }

  public async update(): Promise<void> {
    for (const category of Object.keys(this.#updaters) as CategoryValue[]) {
      const update = this.#updaters[category];

      if (update) {
        this.set(category, await update());
      }
    }
  }
}

const Routing = new RoutingClass(
  {
    [CATEGORIES.PRIMARY]: createPrimaryRoutes,
    [CATEGORIES.PROJECTS]: createProjectsRoutes,
    [CATEGORIES.INFORMATION]: createInformationRoutes,
  },
  {
    [CATEGORIES.INFORMATION]: updateInformationRoutes,
  },
);

export default Routing;
