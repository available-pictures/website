import { createLogger, type Logger } from "vite";

import pkg from "../package.json" with { type: "json" };

export const LOG_PREFIX = `[${pkg.name}]`;

/**
 * Formats a log argument for readable console output.
 */
export function formatLogArg(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/** Stores the active Vite logger used by the plugin. */
let activeLogger: Logger | undefined;

/**
 * Configures the active logger for the plugin.
 */
export function setLogger(
  logLevel: Parameters<typeof createLogger>[0],
  clearScreen: boolean = true,
): void {
  activeLogger = createLogger(logLevel, {
    prefix: LOG_PREFIX,
    allowClearScreen: clearScreen,
  });
}

/**
 * Writes a debug message using the Vite logger when available.
 */
export function log(debug: boolean, ...args: unknown[]): void {
  if (!debug) {
    return;
  }

  const message = args.map(formatLogArg).join(" ");

  if (activeLogger) {
    activeLogger.info(message, { timestamp: true });
    return;
  }

  console.log(LOG_PREFIX, message);
}
