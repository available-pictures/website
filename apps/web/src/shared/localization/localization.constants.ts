import type { Language, LanguageParams } from "./localization.model";

export const DEFAULT_LANGUAGES = {
  SYSTEM: "system",
} as const;

export type SystemLanguage = (typeof DEFAULT_LANGUAGES)[keyof typeof DEFAULT_LANGUAGES];

export const SYSTEM_LANGUAGES = Object.values(DEFAULT_LANGUAGES) as SystemLanguage[];

export const FALLBACK_LANGUAGE = "en";

export const FALLBACK_LANGUAGE_PARAMS: LanguageParams = { direction: "ltr", variant: "latin" };

export const LANGUAGE_PARAMS: Record<Language, Required<LanguageParams>> = {
  ar: { direction: "rtl", variant: "arabic", code: "ar-SA" },
  en: { direction: "ltr", variant: "latin", code: "en-US" },
  es: { direction: "ltr", variant: "latin", code: "es-SP" },
  fr: { direction: "ltr", variant: "latin", code: "fr-FR" },
  ja: { direction: "ltr", variant: "japanese", code: "ja-JP" },
  ru: { direction: "ltr", variant: "cyrillic", code: "ru-RU" },
  zh: { direction: "ltr", variant: "chinese", code: "zh-CN" },
};

export const LANGUAGES = Object.keys(LANGUAGE_PARAMS);
