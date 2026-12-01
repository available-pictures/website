import {
  createLogger as viteCreateLogger,
  type LoggerOptions,
  type LogLevel,
  type LogOptions,
} from "vite";

const DEFAULT_LOG_OPTIONS: LogOptions = { timestamp: true };

export function createLogger(
  level?: LogLevel | undefined,
  loggerOptions?: LoggerOptions,
  logOptions?: LogOptions,
) {
  const logger = viteCreateLogger(level, loggerOptions);

  const _error = logger.error.bind(logger);
  logger.error = (msg: string, options?: LogOptions) =>
    _error(msg, { ...DEFAULT_LOG_OPTIONS, ...logOptions, ...options });

  const _warn = logger.warn.bind(logger);
  logger.warn = (msg: string, options?: LogOptions) =>
    _warn(msg, { ...DEFAULT_LOG_OPTIONS, ...logOptions, ...options });

  const _warnOnce = logger.warnOnce.bind(logger);
  logger.warnOnce = (msg: string, options?: LogOptions) =>
    _warnOnce(msg, { ...DEFAULT_LOG_OPTIONS, ...logOptions, ...options });

  const _info = logger.info.bind(logger);
  logger.info = (msg: string, options?: LogOptions) =>
    _info(msg, { ...DEFAULT_LOG_OPTIONS, ...logOptions, ...options });

  return logger;
}
