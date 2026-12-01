import { dispatchKeydownEvent } from "@packages/keyboard";

export function pressEscape(): boolean {
  return dispatchKeydownEvent("Escape");
}
