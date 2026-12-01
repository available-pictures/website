import { isMacOs as isMacOsDefault, isIOS as isIOSDefault } from "react-device-detect";

export interface FormatTinykeysToAriaOptions {
  /** Windows / macOS specific modifier symbols */
  isMacOs?: boolean;
}

const MODIFIER_ALIASES: Record<string, string> = {
  Ctrl: "Control",
  Cmd: "Meta",
  Command: "Meta",
  Option: "Alt",
  Opt: "Alt",
  Win: "Meta",
  Windows: "Meta",
  Super: "Meta",
};

const ARIA_MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta", "AltGraph"]);

function normalizeModifier(key: string): string {
  return MODIFIER_ALIASES[key] ?? key;
}

function isModifier(key: string): boolean {
  return ARIA_MODIFIERS.has(key);
}

/**
 * Converts a single tinykeys key code (e.g. KeyA, Digit1, NumpadAdd)
 * into a value valid for aria-keyshortcuts.
 */
function convertKeyToAria(key: string): string {
  // --- Handle Key*, Digit*, Numpad* prefixes ---
  if (key.startsWith("Key") && key.length === 4) {
    return key.slice(3).toUpperCase(); // KeyA -> A
  }

  if (key.startsWith("Digit") && key.length === 6) {
    return key.slice(5); // Digit1 -> 1
  }

  if (key.startsWith("Numpad")) {
    const num = key.slice(6);

    // Numpad1 -> 1
    if (/^[0-9]$/.test(num)) {
      return num;
    }

    const numpadMap: Record<string, string> = {
      NumpadAdd: "+",
      NumpadSubtract: "-",
      NumpadMultiply: "*",
      NumpadDivide: "/",
      NumpadDecimal: ".",
      NumpadEnter: "Enter",
    };

    if (key in numpadMap) {
      return numpadMap[key];
    }
  }

  // --- Special keys (matching UI Events KeyboardEvent.key names) ---
  const specialMap: Record<string, string> = {
    // Space
    " ": "Space",
    Space: "Space",

    // Navigation and editing
    Enter: "Enter",
    Tab: "Tab",
    Escape: "Escape",
    Backspace: "Backspace",
    Delete: "Delete",
    Insert: "Insert",
    Home: "Home",
    End: "End",
    PageUp: "PageUp",
    PageDown: "PageDown",
    ArrowUp: "ArrowUp",
    ArrowDown: "ArrowDown",
    ArrowLeft: "ArrowLeft",
    ArrowRight: "ArrowRight",

    // Locks
    CapsLock: "CapsLock",
    NumLock: "NumLock",
    ScrollLock: "ScrollLock",

    // Misc
    PrintScreen: "PrintScreen",
    Pause: "Pause",
    ContextMenu: "ContextMenu",

    // Function keys
    F1: "F1",
    F2: "F2",
    F3: "F3",
    F4: "F4",
    F5: "F5",
    F6: "F6",
    F7: "F7",
    F8: "F8",
    F9: "F9",
    F10: "F10",
    F11: "F11",
    F12: "F12",
  };

  if (key in specialMap) {
    return specialMap[key];
  }

  // --- Single character ---
  // ARIA accepts both upper and lower case; we uppercase for consistency.
  if (key.length === 1) {
    return key.toUpperCase();
  }

  // --- Everything else is returned as is (e.g. already valid ARIA names) ---
  return key;
}

/**
 * Converts a string in tinykeys syntax to the aria-keyshortcuts format.
 *
 * @param shortcut - A string in tinykeys syntax (e.g. "$mod+Shift+K $mod+1")
 * @param isMacOs  - If true, $mod expands to Meta (⌘), otherwise to Control (Ctrl)
 * @returns A string suitable for the aria-keyshortcuts attribute
 *
 * {@link https://github.com/jamiebuilds/tinykeys}
 * {@link https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-keyshortcuts}
 *
 * @example
 * formatTinykeysToAria("$mod+Shift+K", true)  // "Meta+Shift+K"
 * formatTinykeysToAria("$mod+Shift+K", false) // "Control+Shift+K"
 * formatTinykeysToAria("g i", true)           // "G I"
 */
export function formatTinykeysToAria(
  shortcut: string,
  options: FormatTinykeysToAriaOptions = {},
): string {
  const { isMacOs = isMacOsDefault || isIOSDefault } = options;
  // 1. Split into individual presses (sequences are separated by spaces)
  const presses = shortcut.trim().split(/\s+/).filter(Boolean);

  const ariaShortcuts = presses.map((press) => {
    // 2. Split the combination into parts by '+'
    const parts = press.split("+").filter(Boolean);

    const modifiers: string[] = [];
    let mainKey: string | null = null;

    for (const part of parts) {
      let key = part;

      // 3. Expand $mod depending on the platform
      if (key === "$mod") {
        key = isMacOs ? "Meta" : "Control";
      }

      // 4. Normalize modifier names (in case of alternative spellings)
      const normalized = normalizeModifier(key);

      // 5. If it is a modifier — push it to the list, otherwise treat it as the main key
      if (isModifier(normalized)) {
        modifiers.push(normalized);
      } else {
        mainKey = convertKeyToAria(key);
      }
    }

    // 6. ARIA requires exactly one non-modifier key.
    //    If it is missing — return the original press as is (or it could be dropped).
    if (!mainKey) {
      return press;
    }

    // 7. Assemble: all modifiers first, then the main key.
    //    Modifier order does not matter in ARIA, but they must precede the main key.
    return [...modifiers, mainKey].join("+");
  });

  // 8. Multiple shortcuts in ARIA are separated by spaces.
  return ariaShortcuts.join(" ");
}
