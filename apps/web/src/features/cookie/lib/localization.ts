import { defineMiddleware } from "astro:middleware";

import { Config } from "@/shared/config";
import { COOKIE_NAMES } from "@/shared/lib/cookie.constants";
import { createMiddlewareLogger } from "@/shared/lib/logger.middleware";
import {
  LANGUAGES,
  DEFAULT_LANGUAGES,
  FALLBACK_LANGUAGE_PARAMS,
  LANGUAGE_PARAMS,
  type Language,
} from "@/shared/localization";

import { ALTERNATE_LANGUAGE_PAGES_REGEX } from "../model";

import type { APIContext, AstroCookieSetOptions } from "astro";

const LOCALIZATION_LOGGER = createMiddlewareLogger("middleware", "localization");

function resolveLanguage(requested: string | undefined): Language | undefined {
  if (!requested) {
    return undefined;
  }

  const normalized = requested.trim().replace("_", "-").toLowerCase();

  // 1. Exact match: en → en
  const exact = LANGUAGES.find((language) => language.toLowerCase() === normalized);

  if (exact) {
    return exact as Language;
  }

  // 2. Match by language part only:
  // en-US → en
  // en → en-*
  const baseLanguage = normalized.split("-")[0];

  return LANGUAGES.find(
    (language) =>
      language.toLowerCase() === baseLanguage ||
      language.toLowerCase().startsWith(`${baseLanguage}-`),
  ) as Language | undefined;
}

function alternateLanguage(
  context: APIContext,
  cookies?: Cookies.CookieAttributes & AstroCookieSetOptions,
) {
  const pathLanguage = context.url.pathname.match(ALTERNATE_LANGUAGE_PAGES_REGEX)?.[1];
  const resolvedPathLanguage = resolveLanguage(pathLanguage);

  if (!resolvedPathLanguage) {
    return null;
  }

  const url = new URL(context.url);

  context.cookies.set(COOKIE_NAMES.LOCALIZATION.USER_LANGUAGE, resolvedPathLanguage, cookies);

  context.locals.localization = {
    language: resolvedPathLanguage,
    ...(LANGUAGE_PARAMS[resolvedPathLanguage] ?? FALLBACK_LANGUAGE_PARAMS),
  };

  url.pathname = url.pathname
    .replace(new RegExp(`/${resolvedPathLanguage}/?$`), "/")
    .replace(/\/+/g, "/")
    .replace(/(.+)\/$/, "$1");

  const path = `${url.pathname}${url.search}${url.hash}`;

  return context.redirect(path, 302);
}

export default defineMiddleware(async (context, next) => {
  const { cookies, requests } = await Config.main();

  if (requests?.language) {
    const result = alternateLanguage(context, cookies);

    if (result) {
      return result;
    }
  }

  const cookieLanguage = context.cookies.get(COOKIE_NAMES.LOCALIZATION.USER_LANGUAGE)?.value;

  // Resolve the cookie language
  let language = resolveLanguage(cookieLanguage);

  if (!language) {
    // No resolved language from cookie - check Accept-Language header
    const acceptLanguage = context.request.headers.get(COOKIE_NAMES.LOCALIZATION.ACCEPT_LANGUAGE);

    if (acceptLanguage) {
      const preferredLanguages = acceptLanguage
        .split(",")
        .map((value) => value.split(";")[0].trim());

      for (const preferredLanguage of preferredLanguages) {
        if (preferredLanguage.toLowerCase() === DEFAULT_LANGUAGES.SYSTEM) {
          language = undefined;
          break;
        }

        language = resolveLanguage(preferredLanguage);

        if (language) {
          break;
        }
      }
    }
  }

  if (cookieLanguage) {
    context.cookies.set(COOKIE_NAMES.LOCALIZATION.USER_LANGUAGE, cookieLanguage, cookies);
  }

  LOCALIZATION_LOGGER.debug(context, JSON.stringify({ language }));

  // When language is undefined (system selected), pass undefined to frontend
  // so react-i18next uses browser default language detection
  context.locals.localization = {
    language,
    ...(language ? LANGUAGE_PARAMS[language] : FALLBACK_LANGUAGE_PARAMS),
  };

  return next();
});
