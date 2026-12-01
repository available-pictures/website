import { BUILD_APP_USE_FS } from "astro:env/server";

import { NodeConfigReader } from "./backend.node";
import { StaticConfigReader } from "./backend.static";
import { CONFIG_MAIN_FILE } from "./config.constants";

import type { ConfigMainModel, ConfigReader, ReadOptions } from "./config.model";

class ConfigClass implements ConfigReader {
  #reader: ConfigReader = BUILD_APP_USE_FS ? new NodeConfigReader() : new StaticConfigReader();

  constructor() {
    import("@/shared/debug");
  }

  public read<T>(filePath: string, options?: ReadOptions): Promise<T | undefined> {
    return this.#reader.read(filePath, options);
  }

  public async main(): Promise<ConfigMainModel> {
    return (await this.read(CONFIG_MAIN_FILE)) ?? {};
  }
}

export const Config = new ConfigClass();
