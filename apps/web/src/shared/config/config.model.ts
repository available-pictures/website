import type { AstroCookieSetOptions, AstroLoggerLevel } from "astro";

export type ReadOptions = {};

export interface ConfigReader {
  read<T>(filePath: string, options?: ReadOptions): Promise<T | undefined>;
}

export type ConfigMainModel = {
  title?: string;
  debug?: {
    enabled?: boolean;
  };
  terminal?: {
    level?: AstroLoggerLevel;
  };
  requests?: {
    og?: boolean;
    language?: boolean;
  };
  cookies?: Cookies.CookieAttributes & AstroCookieSetOptions;
};
