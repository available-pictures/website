import { Development } from "@packages/development/frontend";

import pkg from "../package.json" with { type: "json" };
import { logger, setLogger } from "./_logger";
import { KeyboardListener } from "./listeners.class";

setLogger(Development.createLogger(pkg));

if (Development.enabled && typeof window !== "undefined") {
  window.development = {
    ...window.development,
    debug: {
      ...window.development?.debug,
      keyboard: {
        get: () => logger.emit(KeyboardListener.get()),
      },
    },
  };
}
