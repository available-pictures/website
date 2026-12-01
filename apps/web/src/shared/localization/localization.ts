import {
  getI18nResourcesFactory,
  initI18n,
  useTranslationFactory,
  createInstance,
} from "@packages/localization/backend";

import { withCustomResources } from "./loader";
import { FALLBACK_LANGUAGE } from "./localization.constants";
import { withUnusedCheck } from "./unused-check";

import type en from "../locales/en";
import type { LocaleKey } from "./localization.model";

const locales = (() => {
  return Object.fromEntries(
    Object.entries(
      import.meta.glob("../locales/*/index.ts", { eager: true, import: "default" }),
    ).map(([path, resource]) => [path.split("/").at(-2), resource as typeof en]),
  ) as Record<string, typeof en>;
})();

export const i18n = createInstance();
export const resources = withCustomResources(...withUnusedCheck(i18n, locales));
export const ns = Object.keys(resources[FALLBACK_LANGUAGE]);

initI18n(i18n, { resources, ns, fallbackLng: FALLBACK_LANGUAGE });

export const useTranslation = useTranslationFactory<LocaleKey>(i18n);
export const getI18nResources = getI18nResourcesFactory(resources, FALLBACK_LANGUAGE);
