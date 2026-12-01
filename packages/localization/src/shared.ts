import i18next from "i18next";

/**
 * Converts a language-region code such as `en-US` to the Open Graph form `en_US`.
 *
 * @example convertLanguageCodeToOpenGraph("en-US") // "en_US"
 */
export function convertLanguageCodeToOpenGraph(language: string) {
  return language.replace("-", "_");
}

/**
 * Returns the ISO 639-1 language subtag from a locale tag, or `undefined` if it is invalid.
 *
 * @example convertLanguageCodeToISO("en-US") // "en"
 */
export function convertLanguageCodeToISO(language: string) {
  try {
    return new Intl.Locale(language).language;
  } catch {
    return undefined;
  }
}

export * from "i18next";
export default i18next;
