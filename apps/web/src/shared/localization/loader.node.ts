import fs from "node:fs";
import path from "pathe";

import { CONFIG_DIRECTORIES, CONFIG_DIRNAME_PATH } from "@/shared/config";
import { createBackendLogger } from "@/shared/lib/logger.backend";

import { isPlainObject, mergeInto, type Resources } from "./resources";

/** <dir>/<language>/<namespace>.json */
const CUSTOM_I18N_DIR = path.join(CONFIG_DIRNAME_PATH, CONFIG_DIRECTORIES.LOCALES);

const LOCALIZATION_LOGGER_WATCH = createBackendLogger("localization", "node", "watch");
const LOCALIZATION_LOGGER_I18N = createBackendLogger("localization", "node", "i18n");

export function loadCustomResources<T extends Resources>(base: T): T {
  if (!fs.existsSync(CUSTOM_I18N_DIR)) {
    return base;
  }

  const result = structuredClone(base) as T;

  const languageEntries = fs
    .readdirSync(CUSTOM_I18N_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory());

  for (const langEntry of languageEntries) {
    const language = langEntry.name;
    const langPath = path.join(CUSTOM_I18N_DIR, language);

    const files = fs
      .readdirSync(langPath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".json"));

    if (files.length === 0) {
      continue;
    }

    for (const file of files) {
      const namespace = path.basename(file.name, ".json");
      const filePath = path.join(langPath, file.name);

      let parsed: unknown;
      try {
        parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      } catch (error) {
        LOCALIZATION_LOGGER_WATCH.warn(`Failed to read ${filePath}: ${error}`);
        continue;
      }
      if (!isPlainObject(parsed)) {
        LOCALIZATION_LOGGER_WATCH.warn(`${filePath} must contain a JSON object`);
        continue;
      }

      mergeInto(result, language, namespace, parsed);
    }
  }

  return result;
}

type Listener = (resources: Resources) => void;

const listeners = new Set<Listener>();
const watchers = new Map<string, fs.FSWatcher>();
let baseResources: Resources | null = null;
let currentResources: Resources | null = null;
let reloadTimer: ReturnType<typeof setTimeout> | null = null;

function getWatchedDirs(): Set<string> {
  const dirs = new Set<string>();

  if (fs.existsSync(CUSTOM_I18N_DIR)) {
    dirs.add(CUSTOM_I18N_DIR);
    for (const entry of fs.readdirSync(CUSTOM_I18N_DIR, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        dirs.add(path.join(CUSTOM_I18N_DIR, entry.name));
      }
    }
  } else {
    const parent = path.dirname(CUSTOM_I18N_DIR);
    if (fs.existsSync(parent)) {
      dirs.add(parent);
    }
  }

  return dirs;
}

function syncWatchers(): void {
  const desired = getWatchedDirs();

  for (const [dir, w] of watchers) {
    if (!desired.has(dir)) {
      w.close();
      watchers.delete(dir);
    }
  }

  for (const dir of desired) {
    if (watchers.has(dir)) {
      continue;
    }
    try {
      const w = fs.watch(dir, () => scheduleReload());
      w.on("error", (error) =>
        LOCALIZATION_LOGGER_WATCH.warn(`Catched watch error (${dir}). ${error}`),
      );
      watchers.set(dir, w);
    } catch (error) {
      LOCALIZATION_LOGGER_WATCH.warn(`Can not watch ${dir}. ${error}`);
    }
  }
}

function emitReload(): void {
  if (!baseResources) {
    return;
  }
  syncWatchers();
  currentResources = loadCustomResources(baseResources);
  for (const listener of listeners) {
    try {
      listener(currentResources);
    } catch (error) {
      LOCALIZATION_LOGGER_WATCH.error(`Listener error. ${error}`);
    }
  }
}

function scheduleReload(): void {
  if (reloadTimer) {
    clearTimeout(reloadTimer);
  }
  reloadTimer = setTimeout(() => {
    reloadTimer = null;
    emitReload();
  }, 100);
}

export function watchCustomResources<T extends Resources>(
  base: T,
  onChange: (resources: T) => void,
): () => void {
  LOCALIZATION_LOGGER_I18N.debug(CUSTOM_I18N_DIR);

  baseResources = base;
  const listener = onChange as Listener;
  listeners.add(listener);

  syncWatchers();
  scheduleReload();

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (reloadTimer) {
        clearTimeout(reloadTimer);
        reloadTimer = null;
      }
      for (const w of watchers.values()) {
        w.close();
      }
      watchers.clear();
      baseResources = null;
      currentResources = null;
    }
  };
}

export function getCurrentResources<T extends Resources>(): T | null {
  return currentResources as T | null;
}
