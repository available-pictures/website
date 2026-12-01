import type i18next from "i18next";
import type { InitOptions, Resource } from "i18next";

export async function initI18n(i18n: typeof i18next, options: InitOptions<object>) {
  return i18n.init(options);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepFallback(fallback: unknown, target: unknown): unknown {
  if (target === undefined || target === "") {
    return fallback;
  }

  if (isRecord(fallback) && isRecord(target)) {
    const keys = new Set([...Object.keys(fallback), ...Object.keys(target)]);

    return Object.fromEntries(
      [...keys].map((key) => [key, deepFallback(fallback[key], target[key])]),
    );
  }

  return target;
}

/**
 * Creates a resource selector that fills missing translations from a fallback language.
 *
 * @param resources - All available i18next resources.
 * @param fallbackLng - Language whose values fill missing keys and namespaces.
 * @returns A function that selects namespaces and languages for an SSR response.
 *
 * @example
 * const getResources = getI18nResourcesFactory(resources, "en");
 * getResources(["common"], ["fr"]);
 */
export function getI18nResourcesFactory(resources: Resource, fallbackLng: string) {
  return (ns: readonly string[], languages: string[] = [fallbackLng]) => {
    return Object.fromEntries(
      languages.map((language) => [
        language,
        Object.fromEntries(
          ns.map((namespace) => [
            namespace,
            // Both sides are optional: the requested language or namespace may be missing, and
            // `deepFallback` already treats an undefined target as "use the fallback".
            deepFallback(resources[fallbackLng]?.[namespace], resources[language]?.[namespace]),
          ]),
        ),
      ]),
    );
  };
}

/**
 * Creates a server-side translator bound to a language and namespace list.
 *
 * @param i18n - The i18next instance initialized for the request.
 * @returns A factory that returns a `t` function for the requested language and namespaces.
 */
export function useTranslationFactory<TLocaleKey extends string = string>(i18n: typeof i18next) {
  return (lng: string, ns: string[] = []) => {
    const backend = { lng, ns };

    return {
      t: (key: TLocaleKey, options?: Record<string, string | number>) =>
        i18n.t(key, { defaultValue: key, ...backend, ...options }),
    };
  };
}

export * from "./shared";
