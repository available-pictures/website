import Cookies from "js-cookie";

import { logger } from "./_logger";

// Development-only: `_debug` pulls in `@packages/development` and `package.json`, so it is loaded
// through a dev-guarded dynamic import. The bundler drops the branch (and this module with it) in
// production. Awaited, so the real logger is attached before any consumer logs.
if (import.meta.env.DEV) {
  await import("./_debug");
}

const _set = Cookies.set.bind(Cookies);
Cookies.set = ((name, value, options) => {
  const attributes = { ...options };

  if (typeof attributes?.expires === "number") {
    /**
     * Converts a lifetime given in seconds into the days js-cookie expects for `expires`.
     */
    attributes.expires = new Date(Date.now() + attributes.expires * 1000);
  }

  if (!attributes?.expires && typeof attributes?.maxAge === "number") {
    /**
     * Converts a lifetime given in seconds into the days js-cookie expects for `expires`.
     */
    attributes.expires = new Date(Date.now() + attributes.maxAge * 1000);

    delete attributes.maxAge;
  }

  logger.emit("Set", { name, value, ...attributes });

  return _set(name, value, attributes);
}) as typeof Cookies.set;

const _get = Cookies.get.bind(Cookies);
Cookies.get = ((name?: string) => {
  const value = name ? _get(name) : _get();

  logger.emit("Get", { name, value });

  return value;
}) as typeof Cookies.get;

const _remove = Cookies.remove.bind(Cookies);
Cookies.remove = ((name, options) => {
  logger.emit("Remove", { name });

  return _remove(name, options);
}) as typeof Cookies.remove;

/**
 * Provide cookies from astro to react components for SSR
 */
export type PropsWithCookies<P = unknown> = P & {
  /**
   * The cookies to use for SSR.
   */
  cookies?: Cookies.CookieAttributes;
};

/**
 * Preserves the optional cookies prop when composing a React component for SSR.
 * This wrapper does not read or write cookies; use `Cookies` for browser cookie operations.
 */
export function withCookies<P extends object>(
  Component: React.ComponentType<P>,
): React.ComponentType<P & PropsWithCookies> {
  return function WithCookies(props: P & PropsWithCookies) {
    return <Component {...(props as P)} />;
  };
}

export { Cookies };
