import { DEFAULT_THEMES, type ThemeValue } from "@packages/theme";

type Favicon = string;

export type FaviconValues = {
  system: Favicon;
  light: Favicon;
  dark: Favicon;
};

export function resolveFaviconHref(theme: ThemeValue, hrefs: FaviconValues) {
  switch (theme) {
    case DEFAULT_THEMES.LIGHT:
      return hrefs.light;
    case DEFAULT_THEMES.DARK:
      return hrefs.dark;
    default:
      return hrefs.system;
  }
}
