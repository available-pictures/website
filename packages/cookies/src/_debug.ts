import { Development } from "@packages/development/frontend";
import Cookies from "js-cookie";

import pkg from "../package.json" with { type: "json" };
import { setLogger } from "./_logger";

setLogger(Development.createLogger(pkg));

if (Development.enabled && typeof window !== "undefined") {
  window.development = {
    ...window.development,
    debug: {
      ...window.development?.debug,
      cookies: {
        get: Cookies.get,
        set: Cookies.set,
        remove: Cookies.remove,
      },
    },
  };
}
