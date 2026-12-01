import { defineMiddleware } from "astro:middleware";

import { createMiddlewareLogger } from "@/shared/lib/logger.middleware";

const REQUEST_LOGGER = createMiddlewareLogger("middleware", "request");

export default defineMiddleware(async (context, next) => {
  const requestId = crypto.randomUUID();

  context.locals.requestId = requestId;

  REQUEST_LOGGER.debug(context, JSON.stringify({ phase: "preparing" }));

  const response = await next();

  try {
    response.headers.set("X-Request-ID", requestId);
  } catch {
    REQUEST_LOGGER.error(context, JSON.stringify({ phase: "corrupted" }));
    return response;
  }

  REQUEST_LOGGER.debug(context, JSON.stringify({ phase: "prepared" }));
  return response;
});
