import { CONFIG_DIRECTORIES, CONFIG_DIRNAME } from "@/shared/config";

import { isPlainObject, LOCALIZATION_LOGGER, mergeInto, type Resources } from "./resources";

const CUSTOM_I18N_DIR = `/${CONFIG_DIRNAME}/${CONFIG_DIRECTORIES.LOCALES}/`;

/**
 * @requires `CONFIG_DIRECTORIES.LOCALES`
 */
const FILES = import.meta.glob("/config/locales/**/*.json", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

let currentResources: Resources | null = null;

export function loadCustomResources<T extends Resources>(base: T): T {
  const result = structuredClone(base) as T;

  for (const [filePath, content] of Object.entries(FILES)) {
    if (!filePath.startsWith(CUSTOM_I18N_DIR)) {
      continue;
    }

    const relative = filePath.slice(CUSTOM_I18N_DIR.length);
    const parts = relative.split("/");
    if (parts.length !== 2) {
      continue;
    }

    const [language, fileName] = parts;
    if (!fileName.endsWith(".json")) {
      continue;
    }
    const namespace = fileName.slice(0, -".json".length);

    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch (error) {
      LOCALIZATION_LOGGER.warn(`[static] Can not read ${filePath}. ${error}`);
      continue;
    }
    if (!isPlainObject(parsed)) {
      LOCALIZATION_LOGGER.warn(`[static] Does not contains locale object ${filePath}`);
      continue;
    }

    mergeInto(result, language, namespace, parsed);
  }

  return result;
}

/**
 * In serverless the files are static — there is nothing to watch.
 * We cache the state so that getCurrentResources() has something to return.
 */
export function watchCustomResources<T extends Resources>(
  base: T,
  _onChange: (resources: T) => void,
): () => void {
  currentResources = loadCustomResources(base);
  return () => {};
}

export function getCurrentResources<T extends Resources>(): T | null {
  return currentResources as T | null;
}
