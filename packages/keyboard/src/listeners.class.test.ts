import { beforeEach, describe, expect, it, vi } from "vitest";

import { KeyboardListener } from "./listeners.class";

/** The registry is a module-level singleton, so it has to be emptied between tests. */
beforeEach(() => {
  KeyboardListener.get().clear();
});

describe("KeyboardListener", () => {
  it("registers a listener under its key", () => {
    const listener = vi.fn();

    KeyboardListener.add("KeyK", listener);

    expect(KeyboardListener.get().get("KeyK")).toEqual(new Set([listener]));
  });

  it("keeps several listeners under the same key", () => {
    const first = vi.fn();
    const second = vi.fn();

    KeyboardListener.add("KeyK", first);
    KeyboardListener.add("KeyK", second);

    expect(KeyboardListener.get().get("KeyK")?.size).toBe(2);
  });

  it("registers the same listener only once", () => {
    const listener = vi.fn();

    KeyboardListener.add("KeyK", listener);
    KeyboardListener.add("KeyK", listener);

    expect(KeyboardListener.get().get("KeyK")?.size).toBe(1);
  });

  it("removes one listener and keeps the others", () => {
    const first = vi.fn();
    const second = vi.fn();
    KeyboardListener.add("KeyK", first);
    KeyboardListener.add("KeyK", second);

    KeyboardListener.remove("KeyK", first);

    expect(KeyboardListener.get().get("KeyK")).toEqual(new Set([second]));
  });

  it("drops the key once its last listener is gone", () => {
    const listener = vi.fn();
    KeyboardListener.add("KeyK", listener);

    KeyboardListener.remove("KeyK", listener);

    expect(KeyboardListener.get().has("KeyK")).toBe(false);
  });

  it("ignores a removal for a key that was never registered", () => {
    expect(() => KeyboardListener.remove("KeyK", vi.fn())).not.toThrow();
    expect(KeyboardListener.get().size).toBe(0);
  });

  it("ignores removing a listener that was not registered for that key", () => {
    const registered = vi.fn();
    KeyboardListener.add("KeyK", registered);

    KeyboardListener.remove("KeyK", vi.fn());

    expect(KeyboardListener.get().get("KeyK")?.size).toBe(1);
  });

  it("does not touch the other keys when one is emptied", () => {
    const onK = vi.fn();
    const onT = vi.fn();
    KeyboardListener.add("KeyK", onK);
    KeyboardListener.add("KeyT", onT);

    KeyboardListener.remove("KeyK", onK);

    expect(KeyboardListener.get().has("KeyT")).toBe(true);
  });

  it("exposes the live registry rather than a copy", () => {
    KeyboardListener.add("KeyK", vi.fn());

    KeyboardListener.get().set("KeyT", new Set([vi.fn()]));

    expect(KeyboardListener.get().has("KeyT")).toBe(true);
  });
});
