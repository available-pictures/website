import { BUILD_APP_USE_FS } from "astro:env/server";

import { createBackendLogger } from "@/shared/lib/logger.backend";

import { type Resources } from "./resources";

import type i18next from "@packages/localization/shared";

const loader = BUILD_APP_USE_FS ? await import("./loader.node") : await import("./loader.static");

export const { loadCustomResources, watchCustomResources, getCurrentResources } = loader;

const LOCALIZATION_LOGGER_CUSTOM = createBackendLogger("localization", "custom");

export function withCustomResources<T extends Resources>(i18n: typeof i18next, base: T): T {
  const resources = loadCustomResources<T>(base);

  watchCustomResources<T>(base, (updated) => {
    const locales = Object.keys(updated);

    LOCALIZATION_LOGGER_CUSTOM.debug(
      `Updated translations of ${locales.length} languages (${locales})`,
    );

    for (const [lng, ns] of Object.entries(updated)) {
      for (const [nsName, bundle] of Object.entries(ns)) {
        i18n.addResourceBundle(lng, nsName, bundle, true, true);
      }
    }
  });

  return resources;
}
