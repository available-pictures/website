import * as React from "react";
import {
  initReactI18next,
  useTranslation as useI18nTranslation,
  type UseTranslationOptions,
} from "react-i18next";

import i18next from "i18next";

const i18n = i18next.createInstance();

i18n.use(initReactI18next).init();

function loadNamespaceResources(ns: Record<string, unknown>, language: string) {
  for (const [name, resources] of Object.entries(ns)) {
    i18n.addResourceBundle(language, name, resources);
  }
}

function loadLocaleResources(resources: Record<string, Record<string, unknown>>) {
  for (const [language, ns] of Object.entries(resources)) {
    loadNamespaceResources(ns, language);
  }
}

/**
 * Returns the translation function for the requested namespace and i18next options.
 */
export function useTranslation(ns?: string, options?: UseTranslationOptions<"">) {
  const { t } = useI18nTranslation(ns, options);

  return { t };
}

/**
 * Provide language from astro to react components for SSR
 */
export type PropsWithLocale<P = unknown> = P & {
  /**
   * The resources to use for translations.
   */
  resources: Record<string, Record<string, unknown>>;
  /**
   * The language code to use for translations.
   */
  lng: string;
};

/**
 * Wraps a React component with locale resources supplied by an Astro boundary.
 * By default, resources are also forwarded to the wrapped component.
 *
 * @param Component - Component that consumes the localized props.
 * @param options.drilling - Whether to forward `resources` to the wrapped component.
 * @returns A component that accepts the original props plus `resources` and `lng`.
 */
export function withLocale<P extends object>(
  Component: React.ComponentType<P>,
  options: { drilling?: boolean } = { drilling: true },
): React.ComponentType<P & PropsWithLocale> {
  return function WithLocale({ resources, ...props }: P & PropsWithLocale) {
    loadLocaleResources(resources);

    return <Component {...(options.drilling && { resources })} {...(props as P)} />;
  };
}

export * from "./shared";
export * from "react-i18next";
