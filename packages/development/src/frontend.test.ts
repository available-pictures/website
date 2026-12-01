import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import pkg from "../package.json" with { type: "json" };
import { Development } from "./frontend";

type FrontendModule = typeof import("./frontend");

function spyOnDebug() {
  return vi.spyOn(console, "debug").mockImplementation(() => {});
}

let debug = spyOnDebug();

/**
 * Re-evaluates `./frontend` under a controlled environment.
 *
 * `Development` is a module-level singleton whose `enabled` flag is computed once, in the
 * constructor, from `import.meta.env.DEV` and `typeof window`. Both have to be in place before
 * the module is imported, so the module registry is reset and the globals are stubbed first.
 *
 * Note that evaluating the module also fires a fire-and-forget dynamic import of `./_logger`.
 * Tests that care about the line it emits wait for it with `vi.waitFor`; tests that care about the
 * line *not* being emitted need no wait, because that import can never produce output under the
 * conditions they set up.
 */
async function importFrontend({ dev = true, hasWindow = false } = {}) {
  vi.resetModules();
  vi.stubEnv("DEV", dev);
  vi.stubGlobal("window", hasWindow ? {} : undefined);

  const module: FrontendModule = await import("./frontend");

  return module.Development;
}

beforeEach(() => {
  debug = spyOnDebug();
  // The imported singleton is disabled in a node environment; the emit tests opt in explicitly.
  Development.enabled = true;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  Development.enabled = false;
});

describe("Development", () => {
  it("is disabled outside a browser", async () => {
    const development = await importFrontend({ dev: true, hasWindow: false });

    expect(development.enabled).toBe(false);
  });

  it("is enabled in a browser during development", async () => {
    const development = await importFrontend({ dev: true, hasWindow: true });

    expect(development.enabled).toBe(true);
  });

  it("is disabled in a browser in a production build", async () => {
    const development = await importFrontend({ dev: false, hasWindow: true });

    expect(development.enabled).toBe(false);
  });

  it("exposes the Logger class", () => {
    expect(Development.Logger).toBeTypeOf("function");
    expect(new Development.Logger({ name: "pkg" })).toBeInstanceOf(Development.Logger);
  });

  describe("createLogger", () => {
    it("accepts a package.json import as is", () => {
      Development.enabled = true;

      Development.createLogger(pkg).emit("ready");

      expect(debug).toHaveBeenCalledWith(`[${pkg.name}@${pkg.version}]`, "ready");
    });

    it("produces a logger that tags exactly like the class does", () => {
      Development.enabled = true;

      Development.createLogger({ name: "@scope/pkg", version: "1.2.3" }).emit("ready");

      expect(debug).toHaveBeenCalledWith("[@scope/pkg@1.2.3]", "ready");
    });

    it("returns an instance of the exposed Logger class", () => {
      expect(Development.createLogger(pkg)).toBeInstanceOf(Development.Logger);
    });

    it("discards everything while disabled, like the class", () => {
      Development.enabled = false;

      Development.createLogger(pkg).emit("ready");

      expect(debug).not.toHaveBeenCalled();
    });
  });
});

describe("Development.Logger", () => {
  it("prefixes messages with the name and version", () => {
    const logger = new Development.Logger({ name: "@scope/pkg", version: "1.2.3" });

    logger.emit("ready");

    expect(debug).toHaveBeenCalledWith("[@scope/pkg@1.2.3]", "ready");
  });

  it("omits the separator when no version is given", () => {
    const logger = new Development.Logger({ name: "@scope/pkg" });

    logger.emit("ready");

    expect(debug).toHaveBeenCalledWith("[@scope/pkg]", "ready");
  });

  it("omits a blank version, because the tag is built with `filter(Boolean)`", () => {
    const logger = new Development.Logger({ name: "@scope/pkg", version: "" });

    logger.emit("ready");

    expect(debug).toHaveBeenCalledWith("[@scope/pkg]", "ready");
  });

  it("keeps a falsy-looking but real version such as 0.0.0", () => {
    const logger = new Development.Logger({ name: "@scope/pkg", version: "0.0.0" });

    logger.emit("ready");

    expect(debug).toHaveBeenCalledWith("[@scope/pkg@0.0.0]", "ready");
  });

  it("forwards every argument after the tag", () => {
    const logger = new Development.Logger({ name: "pkg" });
    const details = { attempt: 2 };

    logger.emit("failed", details, 42, null);

    expect(debug).toHaveBeenCalledWith("[pkg]", "failed", details, 42, null);
  });

  it("emits nothing at all when there is no message", () => {
    const logger = new Development.Logger({ name: "pkg" });

    logger.emit();

    expect(debug).toHaveBeenCalledWith("[pkg]");
  });

  it("discards messages while disabled", () => {
    const logger = new Development.Logger({ name: "pkg" });
    Development.enabled = false;

    logger.emit("ready");

    expect(debug).not.toHaveBeenCalled();
  });

  it("reads `enabled` on every call rather than at construction time", () => {
    const logger = new Development.Logger({ name: "pkg" });

    Development.enabled = false;
    logger.emit("first");
    expect(debug).not.toHaveBeenCalled();

    Development.enabled = true;
    logger.emit("second");
    expect(debug).toHaveBeenCalledWith("[pkg]", "second");
  });

  it("uses console.debug, not console.log", () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const logger = new Development.Logger({ name: "pkg" });

    logger.emit("ready");

    expect(debug).toHaveBeenCalledOnce();
    expect(log).not.toHaveBeenCalled();
  });
});

describe("./_logger", () => {
  it("is loaded through the dev-guarded dynamic import and announces itself", async () => {
    await importFrontend({ dev: true, hasWindow: true });

    // The import is fire-and-forget, so its module has to be waited for rather than assumed to
    // have settled by the time `import` above resolves.
    await vi.waitFor(() => {
      expect(debug).toHaveBeenCalledWith(
        `[${pkg.name}@${pkg.version}]`,
        "Logger attached to client",
      );
    });
  });

  it("is not loaded in a production build, so the announcement never happens", async () => {
    await importFrontend({ dev: false, hasWindow: true });

    expect(debug).not.toHaveBeenCalled();
  });

  it("stays quiet outside a browser, because the logger is disabled there", async () => {
    await importFrontend({ dev: true, hasWindow: false });

    expect(debug).not.toHaveBeenCalled();
  });
});
