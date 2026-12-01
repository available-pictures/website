import { describe, expect, it, vi } from "vitest";

import { formatTinykeysToAria } from "./format-tinykeys-to-aria";

vi.mock("react-device-detect", () => ({ isMacOs: false, isIOS: false }));

const MAC = { isMacOs: true };
const PC = { isMacOs: false };

describe("formatTinykeysToAria", () => {
  describe("$mod", () => {
    it("expands to Meta on Apple platforms", () => {
      expect(formatTinykeysToAria("$mod+K", MAC)).toBe("Meta+K");
    });

    it("expands to Control elsewhere", () => {
      expect(formatTinykeysToAria("$mod+K", PC)).toBe("Control+K");
    });

    it("defaults to Control when no platform is given and device detection reports none", () => {
      expect(formatTinykeysToAria("$mod+K")).toBe("Control+K");
    });
  });

  describe("modifier aliases", () => {
    it.each([
      ["Ctrl", "Control"],
      ["Cmd", "Meta"],
      ["Command", "Meta"],
      ["Win", "Meta"],
      ["Windows", "Meta"],
      ["Super", "Meta"],
      ["Option", "Alt"],
      ["Opt", "Alt"],
    ])("normalizes %s to %s", (alias, expected) => {
      expect(formatTinykeysToAria(`${alias}+K`, PC)).toBe(`${expected}+K`);
    });

    it("normalizes several aliases at once", () => {
      expect(formatTinykeysToAria("Ctrl+Shift+Opt+K", PC)).toBe("Control+Shift+Alt+K");
    });

    it("leaves canonical ARIA modifier names alone", () => {
      expect(formatTinykeysToAria("Control+Alt+Shift+Meta+K", PC)).toBe("Control+Alt+Shift+Meta+K");
    });

    it("moves modifiers in front of the main key", () => {
      expect(formatTinykeysToAria("K+Shift", PC)).toBe("Shift+K");
    });
  });

  describe("key codes", () => {
    it.each([
      ["KeyA", "A"],
      ["KeyZ", "Z"],
      ["Digit1", "1"],
      ["Numpad1", "1"],
      ["NumpadAdd", "+"],
      ["NumpadSubtract", "-"],
      ["NumpadMultiply", "*"],
      ["NumpadDivide", "/"],
      ["NumpadDecimal", "."],
      ["NumpadEnter", "Enter"],
    ])("converts %s to %s", (code, expected) => {
      expect(formatTinykeysToAria(`Shift+${code}`, PC)).toBe(`Shift+${expected}`);
    });

    it.each([
      ["a", "A"],
      ["z", "Z"],
      ["1", "1"],
      ["-", "-"],
    ])("uppercases the single character %s", (key, expected) => {
      expect(formatTinykeysToAria(key, PC)).toBe(expected);
    });

    it("passes an unmapped code through untouched", () => {
      expect(formatTinykeysToAria("NumpadFoo", PC)).toBe("NumpadFoo");
      expect(formatTinykeysToAria("KeyAB", PC)).toBe("KeyAB");
      expect(formatTinykeysToAria("Digit12", PC)).toBe("Digit12");
    });
  });

  describe("named keys", () => {
    it.each(["Space", "Enter", "Tab", "Escape", "Backspace", "ArrowUp", "PageDown", "F5"])(
      "keeps %s as is",
      (key) => {
        expect(formatTinykeysToAria(key, PC)).toBe(key);
      },
    );

    it("maps the named Space key", () => {
      expect(formatTinykeysToAria("Space", PC)).toBe("Space");
    });

    // Note: a literal space cannot be expressed. The shortcut is split on whitespace before any key
    // is converted, so `" "` collapses to an empty result rather than reaching the `" " -> "Space"`
    // entry of the lookup table, which is therefore unreachable.
    it("cannot express a literal space, which the whitespace split swallows", () => {
      expect(formatTinykeysToAria(" ", PC)).toBe("");
    });
  });

  describe("sequences", () => {
    it("joins a sequence with single spaces", () => {
      expect(formatTinykeysToAria("g i", PC)).toBe("G I");
    });

    it("converts every press of a sequence", () => {
      expect(formatTinykeysToAria("$mod+Shift+K $mod+1", MAC)).toBe("Meta+Shift+K Meta+1");
    });

    it("collapses surrounding and repeated whitespace", () => {
      expect(formatTinykeysToAria("  g   i  ", PC)).toBe("G I");
    });

    it("returns an empty string for an empty shortcut", () => {
      expect(formatTinykeysToAria("", PC)).toBe("");
      expect(formatTinykeysToAria("   ", PC)).toBe("");
    });
  });

  describe("combos without a main key", () => {
    it("returns the press unchanged when only modifiers are given", () => {
      expect(formatTinykeysToAria("Shift", PC)).toBe("Shift");
    });

    it("returns the press unchanged rather than normalizing it", () => {
      expect(formatTinykeysToAria("Ctrl+Shift", PC)).toBe("Ctrl+Shift");
    });
  });
});
