import type { ThemeFactory, ThemeValue, ResolvedTheme } from "./theme.class";

declare global {
  interface Debug {
    theme?: {
      values: ThemeFactory[];
      dispatch: (value: ThemeValue, resolved: ResolvedTheme) => boolean;
    };
  }
}

export {};
