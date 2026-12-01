import { isMacOs, isIOS } from "react-device-detect";

import { Kbd, KbdGroup } from "@available-pictures/ui/kbd";
import { renderAriaToKbd } from "@packages/keyboard/frontend";

export function renderKeyshortcuts(keyshortcuts: string | null) {
  if (!keyshortcuts) {
    return null;
  }

  return renderAriaToKbd(keyshortcuts, { isMacOs: isMacOs || isIOS, KbdGroup, Kbd });
}
