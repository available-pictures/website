/**
 * Stub for Astro's `astro:middleware` virtual module, which only resolves inside an Astro build.
 *
 * `defineMiddleware` does not wrap the handler at runtime — it only provides typing — so identity is
 * a faithful stand-in.
 */
export function defineMiddleware<T>(middleware: T): T {
  return middleware;
}
