import * as React from "react";

import { tinykeys, type KeybindingsMap, type KeybindingOptions } from "tinykeys";

import { KeyboardListener } from "./listeners.class";

const DEFAULT_OPTIONS: KeybindingOptions = {};

/**
 * Registers tinykeys shortcuts on an element, or on `window` when no element is supplied.
 * The hook removes listeners when the component unmounts or its bindings change.
 *
 * @see {@link https://github.com/jamiebuilds/tinykeys}
 *
 * @example
 * useShortcut({ "$mod+KeyK": dispatch });
 */
export function useShortcut(
  keybindingMap: KeybindingsMap,
  element?: HTMLElement,
  options: KeybindingOptions = DEFAULT_OPTIONS,
) {
  if (typeof window === "undefined") {
    return;
  }

  let target: Window | HTMLElement = element as Window | HTMLElement;

  if (!element) {
    target = window;
  }

  React.useEffect(() => {
    const unsubscribe = tinykeys(target, keybindingMap, options);

    for (const key of Object.keys(keybindingMap)) {
      KeyboardListener.add(key, unsubscribe);
    }

    return () => {
      unsubscribe();

      for (const key of Object.keys(keybindingMap)) {
        KeyboardListener.remove(key, unsubscribe);
      }
    };
  }, [keybindingMap, target, options]);
}
