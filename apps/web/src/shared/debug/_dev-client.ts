import { Development } from "@packages/development/frontend";

import { DEBUG_PACKAGE } from "./_dev-package";

if (typeof window !== "undefined") {
  const logger = Development.createLogger(DEBUG_PACKAGE);

  logger.emit({ dependencies: DEBUG_PACKAGE.dependencies });

  window.development = { ...window.development, debug: { ...window.development?.debug, logger } };
}
