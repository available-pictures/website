import { createLogger } from "./logger.base";

export function createBackendLogger(type: string, ...names: string[]) {
  return createLogger<string[]>(
    type,
    (prefix, formatter, ...msg) => `${formatter(prefix)} ${String(...msg)}`,
    ...names,
  );
}
