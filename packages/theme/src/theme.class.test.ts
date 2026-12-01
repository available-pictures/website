// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_THEMES, ThemeFactory } from "./theme.class";
import { ThemeChangedEvent } from "./theme.event";

const DARK_QUERY = "(prefers-color-scheme: dark)";

let media: {
  matches: boolean;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
};

/** Installs a controllable `prefers-color-scheme` media query list. */
function mockPrefersDark(matches: boolean) {
  media = { matches, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  vi.spyOn(window, "matchMedia").mockReturnValue(media as unknown as MediaQueryList);
  return media;
}

beforeEach(() => {
  mockPrefersDark(false);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("ThemeFactory.isValid", () => {
  it.each([DEFAULT_THEMES.LIGHT, DEFAULT_THEMES.DARK, DEFAULT_THEMES.SYSTEM])(
    "accepts %s",
    (value) => {
      expect(ThemeFactory.isValid(value)).toBe(true);
    },
  );

  it.each(["blue", "", "LIGHT", null, undefined, 42])("rejects %o", (value) => {
    expect(ThemeFactory.isValid(value)).toBe(false);
  });
});

describe("ThemeFactory.getThemeByValue", () => {
  it("returns a supported theme as is", () => {
    expect(ThemeFactory.getThemeByValue("dark")).toBe("dark");
  });

  it("falls back to system for an unsupported theme", () => {
    expect(ThemeFactory.getThemeByValue("blue")).toBe("system");
    expect(ThemeFactory.getThemeByValue("")).toBe("system");
  });
});

describe("ThemeFactory", () => {
  it("falls back to system when constructed with an unsupported value", () => {
    // @ts-expect-error deliberately invalid input
    expect(new ThemeFactory("blue").value).toBe("system");
  });

  it("subscribes to the system theme when constructed with system", () => {
    new ThemeFactory("system");

    expect(window.matchMedia).toHaveBeenCalledWith(DARK_QUERY);
    expect(media.addEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("does not subscribe to the system theme for an explicit value", () => {
    new ThemeFactory("dark");

    expect(media.addEventListener).not.toHaveBeenCalled();
  });

  it("does not subscribe to the system theme on the server, where there is no media query", () => {
    vi.stubGlobal("document", undefined);

    const theme = new ThemeFactory("system");

    expect(media.addEventListener).not.toHaveBeenCalled();
    expect(theme.value).toBe("system");
  });
});

describe("ThemeFactory.resolved", () => {
  it("returns an explicit theme unchanged", () => {
    const theme = new ThemeFactory("light");

    expect(theme.resolved).toBe("light");
  });

  it("follows prefers-color-scheme for the system theme", () => {
    mockPrefersDark(true);
    const theme = new ThemeFactory("system");

    expect(theme.resolved).toBe("dark");
  });

  it("resolves the system theme to light when the OS prefers light", () => {
    mockPrefersDark(false);
    const theme = new ThemeFactory("system");

    expect(theme.resolved).toBe("light");
  });

  it("falls back to light during SSR, where the OS preference is unknown", () => {
    const theme = new ThemeFactory("system");
    vi.stubGlobal("window", undefined);

    expect(theme.resolved).toBe("light");
  });
});

describe("ThemeFactory.set", () => {
  it("stores the new value", () => {
    const theme = new ThemeFactory("light");

    theme.set("dark");

    expect(theme.value).toBe("dark");
  });

  it("dispatches a ThemeChangedEvent carrying the value and the resolved theme", () => {
    const theme = new ThemeFactory("light");
    const seen: ThemeChangedEvent[] = [];
    window.addEventListener(ThemeChangedEvent.type, (event) =>
      seen.push(event as ThemeChangedEvent),
    );

    theme.set("dark");

    expect(seen).toHaveLength(1);
    expect(seen[0]?.detail).toEqual({ value: "dark", resolved: "dark" });
  });

  it("resolves the system theme in the event detail", () => {
    mockPrefersDark(true);
    const theme = new ThemeFactory("light");
    const seen: ThemeChangedEvent[] = [];
    window.addEventListener(ThemeChangedEvent.type, (event) =>
      seen.push(event as ThemeChangedEvent),
    );

    theme.set("system");

    expect(seen[0]?.detail).toEqual({ value: "system", resolved: "dark" });
  });

  it("notifies the subscribers", () => {
    const theme = new ThemeFactory("light");
    const listener = vi.fn();
    theme.subscribe(listener);

    theme.set("dark");

    expect(listener).toHaveBeenCalledWith(theme);
  });

  it("stops watching the system theme once an explicit theme is chosen", () => {
    const theme = new ThemeFactory("system");
    expect(media.addEventListener).toHaveBeenCalled();

    theme.set("dark");

    expect(media.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("starts watching the system theme again when it is chosen back", () => {
    const theme = new ThemeFactory("dark");
    expect(media.addEventListener).not.toHaveBeenCalled();

    theme.set("system");

    expect(media.addEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("throws on the server, where there is nothing to apply the theme to", () => {
    const theme = new ThemeFactory("light");
    vi.stubGlobal("document", undefined);

    expect(() => theme.set("dark")).toThrow(/can only be called on the client/);
  });
});

describe("ThemeFactory.apply", () => {
  it("notifies every subscriber", () => {
    const theme = new ThemeFactory("light");
    const first = vi.fn();
    const second = vi.fn();
    theme.subscribe(first);
    theme.subscribe(second);

    theme.apply();

    expect(first).toHaveBeenCalledWith(theme);
    expect(second).toHaveBeenCalledWith(theme);
  });

  it("stops notifying after unsubscribe", () => {
    const theme = new ThemeFactory("light");
    const listener = vi.fn();
    const unsubscribe = theme.subscribe(listener);

    theme.apply();
    unsubscribe();
    theme.apply();

    expect(listener).toHaveBeenCalledOnce();
  });

  it("keeps a listener that was not unsubscribed", () => {
    const theme = new ThemeFactory("light");
    const kept = vi.fn();
    const removed = vi.fn();
    theme.subscribe(kept);
    const unsubscribe = theme.subscribe(removed);

    unsubscribe();
    theme.apply();

    expect(kept).toHaveBeenCalledOnce();
    expect(removed).not.toHaveBeenCalled();
  });

  it("does nothing on the server", () => {
    const theme = new ThemeFactory("light");
    const listener = vi.fn();
    theme.subscribe(listener);
    vi.stubGlobal("document", undefined);

    expect(() => theme.apply()).not.toThrow();
    expect(listener).not.toHaveBeenCalled();
  });

  it("registers the same listener only once", () => {
    const theme = new ThemeFactory("light");
    const listener = vi.fn();
    theme.subscribe(listener);
    theme.subscribe(listener);

    theme.apply();

    expect(listener).toHaveBeenCalledOnce();
  });
});
