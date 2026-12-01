import { DEFAULT_THEMES, ThemeChangedEvent } from "@packages/theme";

export class FaviconError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FaviconError";
  }
}

const THEME_CHANGED_EVENT = ThemeChangedEvent.type;

export function bindFaviconThemeListener({
  id,
  light,
  dark,
  system,
}: {
  id: string;
  light: string;
  dark: string;
  system: string;
}): void {
  const element = document.getElementById(id);

  if (!element) {
    return;
  }

  const handler = (event: Event) => {
    const { value } = (event as CustomEvent).detail;

    switch (value) {
      case DEFAULT_THEMES.SYSTEM:
        element.setAttribute("href", system);
        break;
      case DEFAULT_THEMES.LIGHT:
        element.setAttribute("href", light);
        break;
      case DEFAULT_THEMES.DARK:
        element.setAttribute("href", dark);
        break;
    }
  };

  window.addEventListener(THEME_CHANGED_EVENT, handler);
}
