import type { DevelopmentLogger } from "./shared";

class DevelopmentLoggerClass {
  private readonly name: string;
  private readonly version?: string;

  public constructor({ name, version }: { name: string; version?: string }) {
    this.name = name;
    this.version = version;
  }

  public emit(...args: unknown[]) {
    if (!Development.enabled) {
      return;
    }

    const tag = [this.name, this.version].filter(Boolean).join("@");

    console.debug(`[${tag}]`, ...args);
  }
}

class DevelopmentClass {
  public enabled: boolean;

  public readonly Logger = DevelopmentLoggerClass;

  /**
   * Creates a logger for a package, tagged with its name and version.
   *
   * This is the entry point a package uses to swap its no-op logger for a real one in development:
   * a `package.json` import can be passed straight through.
   *
   * @param identity Package `name` and optional `version`.
   * @returns Logger that emits in development and discards everything otherwise.
   * @example
   * ```ts
   * setLogger(Development.createLogger(pkg));
   * ```
   */
  public createLogger({ name, version }: { name: string; version?: string }): DevelopmentLogger {
    return new DevelopmentLoggerClass({ name, version });
  }

  constructor() {
    this.enabled = import.meta.env.DEV && typeof window !== "undefined";
  }
}

// `@__PURE__` lets the bundler drop the whole class when nothing reads it, which is the case in a
// production build: `Development` is only connected from `./_logger` in development.
export const Development = /* @__PURE__ */ new DevelopmentClass();

// Development-only: the announcement needs `package.json`, so it is loaded through a dev-guarded
// dynamic import. The bundler drops the branch (and this module with it) in production.
if (import.meta.env.DEV) {
  void import("./_logger");
}
