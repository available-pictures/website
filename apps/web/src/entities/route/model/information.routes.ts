import { OpenSource } from "@/entities/opensource/@x/route";
import { Debug } from "@/shared/debug";

import type { Route } from "./routes.model";

export default function create(): Route[] {
  const information: Route[] = [];

  if (OpenSource.has) {
    information.push({
      path: OpenSource.url,
      title: OpenSource.title,
      description: OpenSource.description,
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
