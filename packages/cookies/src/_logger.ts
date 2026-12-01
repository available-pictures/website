import { createLoggerSlot } from "@packages/development";

/**
 * Logger of the package, and the setter that replaces it.
 */
export const { logger, setLogger } = createLoggerSlot();
