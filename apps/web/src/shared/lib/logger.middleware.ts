import pc from "picocolors";

import { createLogger } from "./logger.base";

import type { APIContext } from "astro";

export function createMiddlewareLogger(type: string, ...names: string[]) {
  return createLogger<[APIContext, ...string[]]>(
    type,
    (prefix, formatter, context, ...msg) =>
      [
        formatter(prefix),
        `${context.url.pathname}${context.url.search}${context.url.hash}`,
        pc.dim(context.locals.requestId),
        pc.blue(String(...msg)),
      ].join(" "),
    ...names,
  );
}
