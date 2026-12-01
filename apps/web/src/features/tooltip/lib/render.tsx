import { renderKeyshortcuts } from "./keyshortcuts";
import { renderLabel } from "./label";

export function render(target: HTMLElement) {
  const label = target.getAttribute("aria-label");
  const keyshortcuts = target.getAttribute("aria-keyshortcuts");

  const text = renderLabel(label);
  const kbd = renderKeyshortcuts(keyshortcuts);

  return (
    <div className="flex flex-row flex-wrap gap-x-2">
      {text}
      {kbd}
    </div>
  );
}
