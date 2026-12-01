import { logger } from "./_logger";
import { ThemeChangedEvent } from "./theme.event";

export const DEFAULT_THEMES = {
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
} as const;

export const SYSTEM_THEMES = [DEFAULT_THEMES.SYSTEM] as const;
export const THEMES = [DEFAULT_THEMES.LIGHT, DEFAULT_THEMES.DARK] as const;
export const SUPPORTED_THEMES = [...SYSTEM_THEMES, ...THEMES] as const;

export type ThemeValue = (typeof SUPPORTED_THEMES)[number];
export type ResolvedTheme = Exclude<ThemeValue, typeof DEFAULT_THEMES.SYSTEM>;
type ThemeFunction = (theme: ThemeFactory) => void;

/**
 * Stores a theme preference and applies it to the document on the client.
 * The `system` preference follows `prefers-color-scheme`; its server-side resolution is `light`.
 */
export class ThemeFactory {
  public value: ThemeValue;

  #handler: VoidFunction | undefined;

  #listeners = new Set<ThemeFunction>();

  constructor(value: ThemeValue) {
    this.value = ThemeFactory.isValid(value) ? value : DEFAULT_THEMES.SYSTEM;

    if (this.value === DEFAULT_THEMES.SYSTEM) {
      this.watch();
    }

    if (import.meta.env.DEV && typeof window !== "undefined") {
      window.development?.debug.theme?.values.push(this);
    }
  }

  /**
   * Subscribes to theme changes and returns an unsubscribe function.
   */
  public subscribe(listener: ThemeFunction): VoidFunction {
    this.#listeners.add(listener);

    return () => {
      this.#listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.#listeners) {
      listener(this);
    }

    logger.emit(`Update for ${this.#listeners.size} listeners`, {
      value: this.value,
      resolved: this.resolved,
    });
  }

  /**
   * Theme actually used by the UI.
   *
   * SSR:
   *   system -> falls back to `light` unless you provide a system preference.
   *
   * Client:
   *   system -> uses prefers-color-scheme.
   */
  public get resolved(): ResolvedTheme {
    if (this.value !== DEFAULT_THEMES.SYSTEM) {
      return this.value;
    }

    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? DEFAULT_THEMES.DARK
        : DEFAULT_THEMES.LIGHT;
    }

    // SSR cannot know the user's OS preference.
    return DEFAULT_THEMES.LIGHT;
  }

  /**
   * Create Theme from Astro.cookies / any cookie-like object.
   *
   * ```
   * Astro:
   *   Theme.getThemeByValue(Astro.cookies)
   * ```
   */
  public static getThemeByValue(value: string): ThemeValue {
    return this.isValid(value) ? value : DEFAULT_THEMES.SYSTEM;
  }

  /**
   * Save theme.
   */
  public set(value: ThemeValue): void {
    if (typeof document === "undefined") {
      throw new Error("Theme.set() can only be called on the client");
    }

    this.value = value;

    window.dispatchEvent(new ThemeChangedEvent(this.value, this.resolved));

    this.apply();
  }

  /**
   * Apply theme to <html>.
   */
  public apply(): void {
    if (typeof document === "undefined") {
      return;
    }

    this.notify();

    if (this.value === DEFAULT_THEMES.SYSTEM && !this.#handler) {
      this.watch();
    } else if (this.value !== DEFAULT_THEMES.SYSTEM && this.#handler) {
      this.unwatch();
    }
  }

  public static isValid(value: unknown): value is ThemeValue {
    return SUPPORTED_THEMES.includes(value as ThemeValue);
  }

  private watch() {
    if (typeof document === "undefined") {
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    this.#handler = () => this.apply();

    media.addEventListener("change", this.#handler);

    logger.emit("Subscribe to system theme event");
  }

  private unwatch() {
    if (typeof document === "undefined") {
      return;
    }

    if (!this.#handler) {
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    media.removeEventListener("change", this.#handler);
    this.#handler = undefined;

    logger.emit("Unsubscribe to system theme event");
  }
}
