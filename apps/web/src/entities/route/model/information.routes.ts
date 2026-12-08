import { OpenSource } from "@/entities/opensource/@x/route";
import { Debug } from "@/shared/debug";

import type { Route } from "./routes.model";
import type { OpenSourceInfo } from "@/entities/opensource/@x/route";

export default function create({ openSource }: { openSource?: OpenSourceInfo } = {}): Route[] {
  const information: Route[] = [];

  if (openSource?.has) {
    information.push({
      path: openSource.url,
      title: openSource.title,
      description: openSource.description,
    });
  }

  if (Debug.enabled) {
    information.push({
      path: "/__development-404",
      title: "navigation:error.title",
      description: "navigation:error.description",
      meta: {
        title: "error:title",
      },
    });
  }

  return information;
}

export async function updateInformationRoutes(): Promise<Route[]> {
  return create({ openSource: await OpenSource.current });
}
