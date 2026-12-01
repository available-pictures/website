import { Development } from "@packages/development/frontend";

import pkg from "../package.json" with { type: "json" };
import { setLogger } from "./_logger";
import { ThemeChangedEvent } from "./theme.event";

setLogger(Development.createLogger(pkg));

if (Development.enabled && typeof window !== "undefined") {
  window.development = {
    ...window.development,
    debug: {
      ...window.development?.debug,
      theme: {
        values: [],
        dispatch: (value, resolved) => window.dispatchEvent(new ThemeChangedEvent(value, resolved)),
      },
    },
  };
}
