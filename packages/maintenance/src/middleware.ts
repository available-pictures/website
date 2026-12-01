import { defineMiddleware } from "astro:middleware";

import { Maintenance } from "./maintenance.class";

const SERVICE_UNAVAILABLE_HTTP_CODE = 503;

const SERVICE_X_MAINTENANCE_HEADER = "x-maintenance-mode";

/**
 * Creates Astro middleware that rewrites requests to the maintenance page and returns HTTP 503.
 * Maintenance can be enabled by the `Maintenance` singleton or the `x-maintenance-mode: true`
 * request header.
 *
 * @param pathname - Route to rewrite maintenance requests to.
 * @param callback - Optional callback invoked before each request is checked.
 *
 * @example
 * export default createMiddleware("/503", watchMaintenanceConfig);
 */
export function createMiddleware(pathname: string, callback?: VoidFunction) {
  return defineMiddleware(async (context, next) => {
    await callback?.();

    const isMaintenanceByHeader =
      context.request.headers.get(SERVICE_X_MAINTENANCE_HEADER) === "true";

    const isMaintenanceByService = Maintenance.get();

    const isMaintenanceActive = isMaintenanceByHeader || isMaintenanceByService;

    if (isMaintenanceActive && context.url.pathname !== pathname) {
      const response = await context.rewrite(pathname);

      response.headers.set("Retry-After", "3600");

      return new Response(response.body, {
        status: SERVICE_UNAVAILABLE_HTTP_CODE,
        headers: response.headers,
      });
    }

    return next();
  });
}
