import { Cookies } from "@packages/cookies/frontend";
import { DEFAULT_THEMES, ThemeFactory, type ThemeValue } from "@packages/theme";

import { COOKIE_NAMES } from "@/shared/lib/cookie.constants";

export const Theme = new ThemeFactory(
  (Cookies.get(COOKIE_NAMES.THEME) as ThemeValue) || DEFAULT_THEMES.SYSTEM,
);
