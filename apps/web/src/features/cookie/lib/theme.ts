import { ThemeFactory, type ThemeValue } from "@packages/theme";
import { defineMiddleware } from "astro:middleware";

import { Config } from "@/shared/config";
import { COOKIE_NAMES } from "@/shared/lib/cookie.constants";
import { createMiddlewareLogger } from "@/shared/lib/logger.middleware";

const THEME_LOGGER = createMiddlewareLogger("middleware", "theme");

export default defineMiddleware(async (context, next) => {
  const { cookies } = await Config.main();

  const theme = context.cookies.get(COOKIE_NAMES.THEME)?.value as ThemeValue;

  if (theme) {
    context.cookies.set(COOKIE_NAMES.THEME, theme, cookies);
  }

  context.locals.theme = ThemeFactory.getThemeByValue(theme);

  THEME_LOGGER.debug(context, JSON.stringify({ theme: context.locals.theme }));

  return next();
});
