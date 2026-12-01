import { Events } from "@packages/events";

import type { ResolvedTheme, ThemeValue } from "./theme.class";

const events = new Events("theme");

const THEME_CHANGED_EVENT = events.generate("changed");

interface ThemeChangedDetail {
  value: ThemeValue;
  resolved: ResolvedTheme;
}

export class ThemeChangedEvent extends CustomEvent<ThemeChangedDetail> {
  static readonly type = THEME_CHANGED_EVENT;

  constructor(value: ThemeValue, resolved: ResolvedTheme) {
    super(ThemeChangedEvent.type, {
      detail: { value, resolved },
    });
  }
}
