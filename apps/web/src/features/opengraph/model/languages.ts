import { FALLBACK_LANGUAGE, LANGUAGE_PARAMS, type Language } from "@/shared/localization";

const AVAILABLE_OPENGRAPH_LANGUAGES = Object.entries(LANGUAGE_PARAMS)
  .filter(([, params]) => ["latin", "cyrillic"].includes(params.variant))
  .map(([language]) => language as Language);

function isAvailableOpengraphLanguage(language: Language) {
  return AVAILABLE_OPENGRAPH_LANGUAGES.includes(language);
}

export function getAvailableOpengraphLanguage(language: Language) {
  if (isAvailableOpengraphLanguage(language)) {
    return language;
  }

  return FALLBACK_LANGUAGE;
}
