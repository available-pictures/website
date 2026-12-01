import { afterEach, describe, expect, it, vi } from "vitest";

import { createNoopLogger, type DevelopmentLogger } from "./shared";

describe("createNoopLogger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a logger matching the DevelopmentLogger contract", () => {
    const logger: DevelopmentLogger = createNoopLogger();

    expect(logger).toBeTypeOf("object");
    expect(logger.emit).toBeTypeOf("function");
  });

  it("discards everything it is given", () => {
    const logger = createNoopLogger();
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(logger.emit()).toBeUndefined();
    expect(logger.emit("message")).toBeUndefined();
    expect(logger.emit("message", 1, { nested: true }, [1, 2], undefined)).toBeUndefined();

    expect(debug).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("survives any argument shape without throwing", () => {
    const logger = createNoopLogger();
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    expect(() => logger.emit(circular)).not.toThrow();
    expect(() => logger.emit(Symbol("tag"))).not.toThrow();
    expect(() => logger.emit(() => "callback")).not.toThrow();
  });

  it("returns a fresh instance on every call, so loggers hold no shared state", () => {
    const first = createNoopLogger();
    const second = createNoopLogger();

    expect(first).not.toBe(second);
    expect(first.emit).not.toBe(second.emit);
  });

  it("stays inert when emit is detached from its logger", () => {
    const { emit } = createNoopLogger();

    expect(() => emit("detached")).not.toThrow();
  });
});
