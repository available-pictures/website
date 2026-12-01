export function generateKey(target: HTMLElement) {
  return [target.getAttribute("aria-label"), target.getAttribute("aria-keyshortcuts")].join(" ");
}
