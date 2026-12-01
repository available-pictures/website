import { describe, expect, it, vi } from "vitest";

import { createLoggerSlot } from "./logger-slot";

import type { DevelopmentLogger } from "./shared";

describe("createLoggerSlot", () => {
  it("starts with a no-op logger, so importing it is free in production", () => {
    const { logger } = createLoggerSlot();
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});

    expect(logger.emit("ignored")).toBeUndefined();
    expect(debug).not.toHaveBeenCalled();

    debug.mockRestore();
  });

  it("forwards to the logger installed by setLogger", () => {
    const { logger, setLogger } = createLoggerSlot();
    const emit = vi.fn();

    setLogger({ emit });
    logger.emit("hello", 1);

    expect(emit).toHaveBeenCalledWith("hello", 1);
  });

  it("keeps the same logger object across a replacement, so importers see the new one", () => {
    const { logger, setLogger } = createLoggerSlot();
    const before = logger;

    setLogger({ emit: vi.fn() });

    expect(logger).toBe(before);
  });

  it("forwards to the most recently installed logger", () => {
    const { logger, setLogger } = createLoggerSlot();
    const first = vi.fn();
    const second = vi.fn();

    setLogger({ emit: first });
    setLogger({ emit: second });
    logger.emit("only the last one");

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith("only the last one");
  });

  it("does not call the replaced logger again", () => {
    const { logger, setLogger } = createLoggerSlot();
    const first = vi.fn();

    setLogger({ emit: first });
    setLogger({ emit: vi.fn() });
    logger.emit("after");

    expect(first).not.toHaveBeenCalled();
  });

  it("can be pointed back at a no-op logger", () => {
    const { logger, setLogger } = createLoggerSlot();
    const emit = vi.fn();

    setLogger({ emit });
    setLogger({ emit: () => {} });
    logger.emit("gone");

    expect(emit).not.toHaveBeenCalled();
  });

  it("returns a logger that satisfies the DevelopmentLogger contract", () => {
    const { logger }: { logger: DevelopmentLogger } = createLoggerSlot();

    expect(logger.emit).toBeTypeOf("function");
  });

  it("gives every package its own independent slot", () => {
    const theme = createLoggerSlot();
    const cookies = createLoggerSlot();
    const emit = vi.fn();

    theme.setLogger({ emit });
    cookies.logger.emit("not for theme");

    expect(emit).not.toHaveBeenCalled();
  });
});
