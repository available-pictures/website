/**
 * Minimal logger contract, so a package can type its logger without connecting
 * `@packages/development` in production.
 */
export type DevelopmentLogger = {
  emit: (...args: unknown[]) => void;
};

/**
 * Creates a logger that discards everything.
 *
 * It is the default logger of a package: the real one is created in development only, so this is
 * what stays in a production bundle.
 *
 * @returns Logger with a no-op `emit`.
 * @example
 * ```ts
 * export let logger: DevelopmentLogger = createNoopLogger();
 * ```
 */
export function createNoopLogger(): DevelopmentLogger {
  return { emit: () => {} };
}
