import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP_DIRECTORY = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIRECTORY = resolve(APP_DIRECTORY, "../../node_modules/@takumi-rs");
const DESTINATION_DIRECTORY = resolve(APP_DIRECTORY, "dist/node_modules/@takumi-rs");

await mkdir(dirname(DESTINATION_DIRECTORY), { recursive: true });
await rm(DESTINATION_DIRECTORY, { recursive: true, force: true });
await cp(SOURCE_DIRECTORY, DESTINATION_DIRECTORY, { recursive: true });
