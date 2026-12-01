import { beforeEach, describe, expect, it, vi } from "vitest";

import { createLogger } from "./backend";

const { createLoggerMock } = vi.hoisted(() => ({ createLoggerMock: vi.fn() }));

vi.mock("vite", () => ({ createLogger: createLoggerMock }));

const LEVEL_METHODS = ["error", "warn", "warnOnce", "info"] as const;

function createFakeLogger() {
  return {
    error: vi.fn(),
    warn: vi.fn(),
    warnOnce: vi.fn(),
    info: vi.fn(),
    // Deliberately not wrapped by `createLogger`, to prove they are left alone.
    clearScreen: vi.fn(),
    hasErrorLogged: vi.fn(() => false),
    hasWarned: false,
  };
}

type FakeLogger = ReturnType<typeof createFakeLogger>;

/** The untouched spies, kept so assertions survive the in-place wrapping below. */
let spies: FakeLogger;
/** The object handed to Vite, whose `error`/`warn`/`warnOnce`/`info` `createLogger` replaces. */
let fakeLogger: FakeLogger;

beforeEach(() => {
  spies = createFakeLogger();
  fakeLogger = { ...spies };
  createLoggerMock.mockReset();
  createLoggerMock.mockReturnValue(fakeLogger);
});

describe("createLogger", () => {
  it("delegates to the Vite logger, forwarding the level and its options", () => {
    const options = { prefix: "[vite]" };

    createLogger("warn", options);

    expect(createLoggerMock).toHaveBeenCalledWith("warn", options);
  });

  it("leaves both arguments undefined when no configuration is given", () => {
    createLogger();

    expect(createLoggerMock).toHaveBeenCalledWith(undefined, undefined);
  });

  it("returns the very logger Vite handed back, wrapping it in place", () => {
    expect(createLogger("info")).toBe(fakeLogger);
  });

  it.each(LEVEL_METHODS)("stamps a timestamp onto %s by default", (method) => {
    const logger = createLogger();

    logger[method]("something happened");

    expect(spies[method]).toHaveBeenCalledWith("something happened", { timestamp: true });
  });

  it.each(LEVEL_METHODS)("keeps the message of %s untouched", (method) => {
    const logger = createLogger();
    const message = `${method} with a 100% interesting :warning:`;

    logger[method](message);

    expect(spies[method]).toHaveBeenCalledWith(message, { timestamp: true });
  });

  it.each(LEVEL_METHODS)("lets the shared logOptions override the default for %s", (method) => {
    const logger = createLogger(undefined, undefined, { timestamp: false });

    logger[method]("no stamp");

    expect(spies[method]).toHaveBeenCalledWith("no stamp", { timestamp: false });
  });

  it.each(LEVEL_METHODS)("merges extra logOptions for %s instead of replacing them", (method) => {
    const logger = createLogger(undefined, undefined, { timestamp: false, environment: "web" });

    logger[method]("custom");

    expect(spies[method]).toHaveBeenCalledWith("custom", {
      timestamp: false,
      environment: "web",
    });
  });

  it.each(LEVEL_METHODS)("lets per-call options win over the shared ones for %s", (method) => {
    const logger = createLogger(undefined, undefined, { timestamp: false });

    logger[method]("overridden", { timestamp: true });

    expect(spies[method]).toHaveBeenCalledWith("overridden", { timestamp: true });
  });

  it("leaves the default timestamp in place when only an unrelated option is passed", () => {
    const logger = createLogger(undefined, undefined, { environment: "web" });

    logger.warn("hybrid");

    expect(spies.warn).toHaveBeenCalledWith("hybrid", { timestamp: true, environment: "web" });
  });

  it("does not leak options between calls through the shared defaults", () => {
    const logger = createLogger();

    logger.info("first", { clear: true });
    logger.info("second");

    expect(spies.info).toHaveBeenNthCalledWith(1, "first", { timestamp: true, clear: true });
    expect(spies.info).toHaveBeenNthCalledWith(2, "second", { timestamp: true });
  });

  it("works when a wrapped method is detached from the logger", () => {
    const { warn } = createLogger();

    warn("detached");

    expect(spies.warn).toHaveBeenCalledWith("detached", { timestamp: true });
  });

  it("replaces only the four log-level methods", () => {
    const logger = createLogger();

    expect(logger.error).not.toBe(spies.error);
    expect(logger.warn).not.toBe(spies.warn);
    expect(logger.warnOnce).not.toBe(spies.warnOnce);
    expect(logger.info).not.toBe(spies.info);
  });

  it("forwards the methods it does not wrap to the Vite logger unchanged", () => {
    const logger = createLogger();
    const error = new Error("boom");

    logger.clearScreen("warn");
    logger.hasErrorLogged(error);

    expect(spies.clearScreen).toHaveBeenCalledWith("warn");
    expect(spies.hasErrorLogged).toHaveBeenCalledWith(error);
    expect(logger.clearScreen).toBe(spies.clearScreen);
    expect(logger.hasErrorLogged).toBe(spies.hasErrorLogged);
  });

  it("passes the `hasWarned` flag through by reference", () => {
    const logger = createLogger();

    expect(logger.hasWarned).toBe(spies.hasWarned);
  });
});
