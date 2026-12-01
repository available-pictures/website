import React from "react";
import { isMacOs as isMacOsDefault } from "react-device-detect";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface FormatAriaToKeyboardOptions {
  /** Windows / macOS specific modifier symbols */
  isMacOs?: boolean;
  /** Component (or intrinsic tag) used as the wrapper for one key-combo */
  KbdGroup: React.ElementType<{ children?: React.ReactNode }>;
  /** Component (or intrinsic tag) used for a single key */
  Kbd: React.ElementType<{ children?: React.ReactNode }>;

  /**
   * Separator BETWEEN the keys of a single combination.
   *  - when mergeKeys=false — inserted as a separate node between the <Kbd>s;
   *  - when mergeKeys=true  — concatenated into a string inside a single <Kbd>.
   * Default: " + " when mergeKeys=true, "+" when mergeKeys=false.
   */
  KbdSeparator?: React.ReactNode;

  /**
   * Separator BETWEEN combinations (a sequence of presses).
   * Default — a comma followed by a space: ", ".
   * You can pass "then", an arrow "→", an icon, etc.
   */
  KbdGroupSeparator?: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/*  Lookup tables                                                      */
/* ------------------------------------------------------------------ */

const createModifiersMap = (isMacOs: boolean): Record<string, string> => ({
  Meta: isMacOs ? "⌘" : "Ctrl",
  Control: isMacOs ? "⌃" : "Ctrl",
  Ctrl: isMacOs ? "⌃" : "Ctrl",
  Alt: isMacOs ? "⌥" : "Alt",
  Option: isMacOs ? "⌥" : "Alt",
  Shift: isMacOs ? "⇧" : "Shift",
});

const KEYS_ARIA_TO_KBD: Record<string, string> = {
  // locks & specials
  CapsLock: "Caps Lock",
  NumLock: "Num Lock",
  ScrollLock: "Scroll Lock",
  SymbolLock: "Symbol Lock",

  // navigation / editing
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  ArrowUp: "↑",
  Backspace: "⌫",
  Delete: "Del",
  End: "End",
  Escape: "Esc",
  Home: "Home",
  Insert: "Ins",
  NumpadAdd: "+",
  NumpadDecimal: ".",
  NumpadDivide: "/",
  NumpadEnter: "Enter",
  NumpadMultiply: "*",
  NumpadSubtract: "-",
  PageDown: "PgDn",
  PageUp: "PgUp",
  Space: "Space",
  Tab: "Tab",
  Enter: "Enter",

  // punctuation
  Backquote: "`",
  Backslash: "\\",
  BracketLeft: "[",
  BracketRight: "]",
  Comma: ",",
  Equal: "=",
  Minus: "-",
  Period: ".",
  Quote: "'",
  Semicolon: ";",
  Slash: "/",

  // function keys
  F12: "F12",
  F11: "F11",
  F10: "F10",
  F1: "F1",
  F2: "F2",
  F3: "F3",
  F4: "F4",
  F5: "F5",
  F6: "F6",
  F7: "F7",
  F8: "F8",
  F9: "F9",
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

type Combo = string[];
type Sequence = Combo[];

function convertAriaTokenToKbd(token: string, modifiers: Record<string, string>): string {
  if (token in modifiers) {
    return modifiers[token];
  }

  if (token in KEYS_ARIA_TO_KBD) {
    return KEYS_ARIA_TO_KBD[token];
  }

  return token;
}

function convertAriaToKbd(sequence: Sequence, modifiers: Record<string, string>): Sequence {
  return sequence.map((combo) => combo.map((token) => convertAriaTokenToKbd(token, modifiers)));
}

const KBD_GROUP_SEPARATOR = /\s+/;
const KBD_SEPARATOR = /\+/;

/**
 * "Alt+K Control+E" -> [["Alt", "K"], ["Control", "E"]]
 */
function formatShortcutToSequence(input: string): Sequence {
  const trimmed = input.trim();

  return trimmed.split(KBD_GROUP_SEPARATOR).map((combo) =>
    combo
      .split(KBD_SEPARATOR)
      .map((key) => key.trim())
      .filter(Boolean),
  );
}

function intersperse<T extends React.ReactNode>(
  items: T[],
  separator: React.ReactNode,
): React.ReactNode[] {
  const result: React.ReactNode[] = [];
  items.forEach((item, i) => {
    if (i > 0 && separator !== null) {
      result.push(separator);
    }
    result.push(item);
  });
  return result;
}

export function getAriaCombos(ariaKeyshortcuts: string) {
  return ariaKeyshortcuts.trim().split(/\s+/).filter(Boolean);
}

/**
 * Turns an `aria-keyshortcuts` string into React elements.
 *
 * {@link https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-keyshortcuts}
 *
 * @param ariaKeyshortcuts - The value of an `aria-keyshortcuts` attribute.
 * @param options - Key elements, grouping elements, and display options.
 * @returns A React element showing the shortcut in a keyboard-friendly format.
 *
 * @example
 * renderAriaToKbd("Control+Z Alt+T", {
 *   isMacOs: false,
 *   KbdGroup: KbdGroup,
 *   Kbd: Kbd,
 * });
 * // <KbdGroup>
 * //   <Kbd>Ctrl + Z Alt + T</Kbd>
 * // </KbdGroup>
 * //
 */
export function renderAriaToKbd(
  ariaKeyshortcuts: string,
  options: FormatAriaToKeyboardOptions,
): React.ReactElement {
  const {
    isMacOs = isMacOsDefault,
    KbdGroup,
    Kbd,
    KbdSeparator = isMacOs ? "" : " + ",
    KbdGroupSeparator = " ",
  } = options;

  const modifiers = createModifiersMap(isMacOs);
  const sequence = formatShortcutToSequence(ariaKeyshortcuts);
  const kbds = convertAriaToKbd(sequence, modifiers);

  return (
    <KbdGroup>
      <Kbd>
        {kbds.map((kbd, comboIndex) => (
          <React.Fragment key={comboIndex}>
            {comboIndex > 0 ? KbdGroupSeparator : null}
            {intersperse(kbd, KbdSeparator)}
          </React.Fragment>
        ))}
      </Kbd>
    </KbdGroup>
  );
}
