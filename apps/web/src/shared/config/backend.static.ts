import path from "pathe";

import { CONFIG_DIRNAME } from "./config.constants";

import type { ConfigReader } from "./config.model";

const CONFIG_FILES = import.meta.glob("/config/**/*", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export class StaticConfigReader implements ConfigReader {
  public async read<T>(filePath: string, _options: {} = {}): Promise<T | undefined> {
    const key = "/" + path.posix.join(CONFIG_DIRNAME, filePath);
    const content = CONFIG_FILES[key];

    if (content === undefined) {
      return undefined;
    }

    return JSON.parse(content) as T;
  }
}
