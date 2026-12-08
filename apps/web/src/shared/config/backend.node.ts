import path from "pathe";

import { createBackendLogger } from "@/shared/lib/logger.backend";

import { ConfigBus, ConfigChangedEvent } from "./bus";
import { CONFIG_DIRNAME_PATH } from "./config.constants";

import type { Stats } from "node:fs";

type ReadOptions = { json?: boolean; silent?: boolean };
type ReadOptionsText = { json?: false; silent?: boolean };
type ReadOptionsJson = { json: true; silent?: boolean };

interface ConfigReader {
  read(filePath: string, options: ReadOptionsText): Promise<string | undefined>;
  read<T>(filePath: string, options: ReadOptionsJson): Promise<T | undefined>;
  read<T>(filePath: string, options?: ReadOptions): Promise<string | T | undefined>;
}

type CacheEntry = {
  mtimeMs: number;
  content: unknown;
};

export const CONFIG_LOGGER = createBackendLogger("config", "node", "read");

export class NodeConfigReader implements ConfigReader {
  #path = CONFIG_DIRNAME_PATH;
  #cache = new Map<string, CacheEntry>();
  #processed = new Map<string, Promise<unknown>>();

  public read<T>(filePath: string, _options: {} = {}): Promise<T | undefined> {
    const file = path.join(this.#path, filePath);
    const processed = this.#processed.get(file);

    if (processed) {
      return processed as Promise<T | undefined>;
    }

    const promise = this.#get<T>(filePath, file);
    this.#processed.set(file, promise);

    void promise.then(
      () => {
        if (this.#processed.get(file) === promise) {
          this.#processed.delete(file);
        }
      },
      () => {
        if (this.#processed.get(file) === promise) {
          this.#processed.delete(file);
        }
      },
    );

    return promise;
  }

  async #get<T>(filePath: string, file: string): Promise<T | undefined> {
    const fs = await import("node:fs/promises");

    let stats: Stats;

    try {
      stats = await fs.stat(file);
      const cached = this.#cache.get(file);

      if (cached?.mtimeMs === stats.mtimeMs) {
        return cached.content as T | undefined;
      }
    } catch {
      return undefined;
    }

    try {
      const content = await fs.readFile(file, "utf-8");

      CONFIG_LOGGER.debug(file);

      const json = JSON.parse(content) as T;
      this.#cache.set(file, { mtimeMs: stats.mtimeMs, content: json });

      const { type, detail } = new ConfigChangedEvent(json, filePath);
      ConfigBus.emit(type, detail);

      return json;
    } catch (error) {
      CONFIG_LOGGER.error(`Unable to read ${file}. ${error}`);

      return undefined;
    }
  }
}
