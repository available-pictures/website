import pc from "picocolors";

import { logger } from "./logger.output";

import type { AstroLoggerLevel } from "astro";
import type { Formatter } from "picocolors/types";

type Method = typeof logger.write | typeof logger._log;

const COLOR: Record<AstroLoggerLevel, Formatter> = {
  debug: pc.gray,
  info: pc.blue,
  warn: pc.yellow,
  error: pc.red,
  silent: (input) => String(input) || "",
};

const ADDITIONAL_INFO: Partial<Record<AstroLoggerLevel, string>> = {
  error: "[ERROR]",
};

function _format<TArgs extends unknown[]>(
  level: AstroLoggerLevel,
  prefix: string,
  formatter: Formatter,
  ...msg: TArgs
) {
  return [
    formatter(prefix),
    level in ADDITIONAL_INFO ? formatter(ADDITIONAL_INFO[level]) : null,
    String(...msg),
  ]
    .filter(Boolean)
    .join(" ");
}

export function writeLog<TArgs extends unknown[]>(
  write: Method,
  level: AstroLoggerLevel,
  prefix: string,
  format: (prefix: string, formatter: Formatter, ...args: TArgs) => string = (
    prefix,
    formatter,
    ...msg
  ) => _format(level, prefix, formatter, ...msg),
  ...args: TArgs
) {
  return write({ level, message: format(prefix, COLOR[level], ...args) });
}

export function createLogger<TArgs extends unknown[]>(
  type: string,
  format: (prefix: string, formatter: Formatter, ...args: TArgs) => string,
  ...names: string[]
): Record<AstroLoggerLevel, (...args: TArgs) => void> {
  const prefix = `[${[type, ...names].join("/")}]`;

  const make = (level: AstroLoggerLevel, ...args: TArgs) =>
    writeLog(logger.write, level, prefix, format, ...args);

  return {
    debug: (...args: TArgs) => make("debug", ...args),
    info: (...args: TArgs) => make("info", ...args),
    warn: (...args: TArgs) => make("warn", ...args),
    error: (...args: TArgs) => make("error", ...args),
    silent: (..._args: TArgs) => undefined,
  };
}
