/**
 * Dispatches a bubbling synthetic `keyup` event from the document root.
 * Call only in a browser environment.
 */
export function dispatchKeyupEvent(key: string, code: string = key) {
  return document.documentElement.dispatchEvent(
    new KeyboardEvent("keyup", { key, code, bubbles: true }),
  );
}

/**
 * Dispatches a bubbling synthetic `keydown` event from the document root.
 * Call only in a browser environment.
 */
export function dispatchKeydownEvent(key: string, code: string = key) {
  return document.documentElement.dispatchEvent(
    new KeyboardEvent("keydown", { key, code, bubbles: true }),
  );
}
