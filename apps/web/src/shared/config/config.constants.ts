import path from "pathe";

export const CONFIG_DIRNAME = "config";
const CONFIG_BASE_PATH =
  process.env.PUBLIC_APP_PATH ||
  (import.meta.env.DEV ? process.cwd() : path.join(import.meta.dirname, "../../"));

export const CONFIG_DIRNAME_PATH = path.join(CONFIG_BASE_PATH, CONFIG_DIRNAME);

export const CONFIG_MAIN_FILE = "main.json";
