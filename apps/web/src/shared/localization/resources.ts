import { createBackendLogger } from "@/shared/lib/logger.backend";

export type Resources = Record<string, Record<string, unknown>>;

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Recursive merge: override takes precedence over base, all other keys are preserved. */
export function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return (override === undefined ? base : override) as T;
  }
  const result: Record<string, unknown> = { ...base };
  for (const [key, overrideValue] of Object.entries(override)) {
    result[key] =
      key in base
        ? deepMerge((base as Record<string, unknown>)[key], overrideValue)
        : overrideValue;
  }
  return result as T;
}

/** Shared part of both loaders: merges the bundle into result. */
export function mergeInto(
  result: Resources,
  language: string,
  namespace: string,
  parsed: Record<string, unknown>,
): void {
  if (!result[language]) {
    Object.assign(result, { [language]: {} });
  }
  const currentNamespace = (result[language][namespace] as Record<string, unknown>) ?? {};
  result[language][namespace] = deepMerge(currentNamespace, parsed);
}

export const LOCALIZATION_LOGGER = createBackendLogger("localization");
