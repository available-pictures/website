import { createNoopLogger, type DevelopmentLogger } from "./shared";

/**
 * A logger together with the setter that replaces it.
 */
export type LoggerSlot = {
  /** Logger to use. It forwards to whichever logger is currently installed. */
  logger: DevelopmentLogger;
  /** Replaces the installed logger. */
  setLogger: (value: DevelopmentLogger) => void;
};

/**
 * Creates the logger slot of one package.
 *
 * The slot starts with a no-op logger, so a module that only imports `logger` is free in production;
 * a development-only module installs the real one through `setLogger`. The state lives here, so a
 * package does not have to repeat the mutable binding and the setter.
 *
 * @returns Logger to use everywhere, plus the setter for the development-only module.
 * @example
 * ```ts
 * // `_logger.ts`, imported by both builds
 * export const { logger, setLogger } = createLoggerSlot();
 * ```
 * @example
 * ```ts
 * // `_debug.ts`, imported behind `if (import.meta.env.DEV)`
 * setLogger(Development.createLogger(pkg));
 * ```
 */
export function createLoggerSlot(): LoggerSlot {
  let current = createNoopLogger();

  return {
    logger: {
      emit: (...args) => current.emit(...args),
    },
    setLogger: (value) => {
      current = value;
    },
  };
}
