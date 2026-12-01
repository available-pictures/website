import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { getAriaCombos, renderAriaToKbd } from "./render-aria-to-kbd";

vi.mock("react-device-detect", () => ({ isMacOs: false }));

const TAGS = { KbdGroup: "span", Kbd: "kbd" } as const;

const render = (shortcut: string, options: Record<string, unknown> = {}) =>
  renderToStaticMarkup(
    renderAriaToKbd(shortcut, { ...TAGS, ...options } as Parameters<typeof renderAriaToKbd>[1]),
  );

describe("getAriaCombos", () => {
  it("splits a sequence into its combos", () => {
    expect(getAriaCombos("Control+K Alt+T")).toEqual(["Control+K", "Alt+T"]);
  });

  it("collapses surrounding and repeated whitespace", () => {
    expect(getAriaCombos("  Control+K   Alt+T ")).toEqual(["Control+K", "Alt+T"]);
  });

  it("returns nothing for an empty string", () => {
    expect(getAriaCombos("")).toEqual([]);
    expect(getAriaCombos("   ")).toEqual([]);
  });
});

describe("renderAriaToKbd", () => {
  it("wraps everything in a single Kbd inside a KbdGroup", () => {
    expect(render("Control+K")).toBe("<span><kbd>Ctrl + K</kbd></span>");
  });

  describe("modifiers", () => {
    it("uses the macOS symbols on Apple platforms", () => {
      expect(render("Meta+K", { isMacOs: true })).toBe("<span><kbd>⌘K</kbd></span>");
      expect(render("Control+K", { isMacOs: true })).toBe("<span><kbd>⌃K</kbd></span>");
      expect(render("Alt+K", { isMacOs: true })).toBe("<span><kbd>⌥K</kbd></span>");
      expect(render("Shift+K", { isMacOs: true })).toBe("<span><kbd>⇧K</kbd></span>");
    });

    it("uses the plain names elsewhere", () => {
      expect(render("Meta+K", { isMacOs: false })).toBe("<span><kbd>Ctrl + K</kbd></span>");
      expect(render("Shift+K", { isMacOs: false })).toBe("<span><kbd>Shift + K</kbd></span>");
    });

    it("normalizes aliases such as Ctrl and Option", () => {
      expect(render("Ctrl+K", { isMacOs: false })).toBe("<span><kbd>Ctrl + K</kbd></span>");
      expect(render("Option+K", { isMacOs: false })).toBe("<span><kbd>Alt + K</kbd></span>");
    });
  });

  describe("keys", () => {
    it.each([
      ["ArrowUp", "↑"],
      ["ArrowDown", "↓"],
      ["Escape", "Esc"],
      ["CapsLock", "Caps Lock"],
      ["PageDown", "PgDn"],
      ["Backspace", "⌫"],
      ["NumpadAdd", "+"],
    ])("renders %s as %s", (aria, kbd) => {
      expect(render(aria, { isMacOs: false })).toBe(`<span><kbd>${kbd}</kbd></span>`);
    });

    it("passes an unknown token through untouched", () => {
      expect(render("KeyZ", { isMacOs: false })).toBe("<span><kbd>KeyZ</kbd></span>");
    });
  });

  describe("separators", () => {
    it("joins the keys of a combo with ' + ' outside macOS", () => {
      expect(render("Control+Alt+K", { isMacOs: false })).toBe(
        "<span><kbd>Ctrl + Alt + K</kbd></span>",
      );
    });

    it("joins the keys of a combo with nothing on macOS", () => {
      expect(render("Control+Alt+K", { isMacOs: true })).toBe("<span><kbd>⌃⌥K</kbd></span>");
    });

    it("joins the combos of a sequence with a space", () => {
      expect(render("Control+K Alt+T", { isMacOs: false })).toBe(
        "<span><kbd>Ctrl + K Alt + T</kbd></span>",
      );
    });

    it("accepts custom separators", () => {
      expect(
        render("Control+K Alt+T", {
          isMacOs: false,
          KbdSeparator: "/",
          KbdGroupSeparator: " then ",
        }),
      ).toBe("<span><kbd>Ctrl/K then Alt/T</kbd></span>");
    });
  });

  it("renders a single combo without a group separator", () => {
    expect(render("K", { isMacOs: false })).toBe("<span><kbd>K</kbd></span>");
  });

  it("uses custom wrapper tags", () => {
    expect(render("K", { KbdGroup: "div", Kbd: "code" })).toBe("<div><code>K</code></div>");
  });
});
