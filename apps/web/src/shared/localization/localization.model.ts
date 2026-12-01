import type { resources } from "./localization";

export type Language = keyof typeof resources;
export type Direction = "ltr" | "rtl";
export type FontVariant = "latin" | "cyrillic" | "arabic" | "chinese" | "japanese";

export type LanguageParams = {
  direction: Direction;
  variant: FontVariant;
  /**
   * BCP 47 language tag
   *
   * {@link https://developer.mozilla.org/en-US/docs/Glossary/BCP_47_language_tag}
   */
  code?: string;
};

type Translations = typeof resources.en;
type Path<T, P = string | number | boolean | null | undefined> = T extends P
  ? never
  : {
      [K in keyof T & string]: T[K] extends P ? K : `${K}.${Path<T[K]>}`;
    }[keyof T & string];

export type LocaleKey = {
  [K in keyof Translations & string]: `${K}:${Path<Translations[K]>}`;
}[keyof Translations & string];
