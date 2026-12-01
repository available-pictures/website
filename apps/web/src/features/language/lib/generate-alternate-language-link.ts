export function generateAlternateLanguageLink({ origin, pathname }: URL, language: string) {
  return `${origin}${pathname.replace(/\/$/, "")}/${language.replace(/^\//, "")}`;
}
