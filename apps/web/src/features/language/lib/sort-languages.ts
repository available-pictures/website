import type { Language } from "@/shared/localization";

export function sortLanguages(a: Language, b: Language): number {
  const aLocale = new Intl.Locale(a).maximize();
  const bLocale = new Intl.Locale(b).maximize();

  if (aLocale.script && bLocale.script) {
    return bLocale.script.localeCompare(aLocale.script);
  }

  return 0;
}
