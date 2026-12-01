import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { collectNotPatterns, cssBlock, updateCss } from "./css";

import type { Mock } from "vitest";
const SOURCE_START = "/* vite-tailwind-auto-source:start */";
const SOURCE_END = "/* vite-tailwind-auto-source:end */";

const ROOT = path.resolve("/project");
const CSS_FILE = path.join(ROOT, "src", "app.css");

describe("cssBlock", () => {
  it("emits just the markers when there is nothing to register", () => {
    expect(cssBlock(CSS_FILE, [], [], ROOT)).toBe(`${SOURCE_START}\n${SOURCE_END}`);
  });

  it("wraps the sources in the generated block", () => {
    const source = path.join(ROOT, "src", "ui", "Comp.mjs");

    expect(cssBlock(CSS_FILE, [source], [], ROOT)).toBe(
      `${SOURCE_START}\n@source "./ui/Comp.mjs";\n${SOURCE_END}`,
    );
  });

  it("lists the negative patterns before the positive ones", () => {
    const source = path.join(ROOT, "src", "ui", "Comp.mjs");
    const notPattern = path.join(ROOT, "src", "ui");

    const lines = cssBlock(CSS_FILE, [source], [notPattern], ROOT).split("\n");

    expect(lines[1]).toBe(`@source not "./ui";`);
    expect(lines[2]).toBe(`@source "./ui/Comp.mjs";`);
  });

  it("emits one entry per source, in order", () => {
    const sources = ["A", "B", "C"].map((name) => path.join(ROOT, "src", `${name}.mjs`));

    const lines = cssBlock(CSS_FILE, sources, [], ROOT).split("\n");

    expect(lines.slice(1, -1)).toEqual([
      `@source "./A.mjs";`,
      `@source "./B.mjs";`,
      `@source "./C.mjs";`,
    ]);
  });

  it("escapes quotes so a path cannot break out of the quoted value", () => {
    const source = path.join(ROOT, "src", 'we"ird.mjs');

    expect(cssBlock(CSS_FILE, [source], [], ROOT)).toContain(`@source "./we\\"ird.mjs";`);
  });
});

describe("collectNotPatterns", () => {
  const target = (packages: Record<string, string[]>) => ({ src: "./app.css", packages });

  it("builds one glob per configured package", () => {
    const patterns = collectNotPatterns([target({ ui: ["@available-pictures/ui"] })], ["ts"], ROOT);

    expect(patterns).toHaveLength(1);
    // The extensions are always brace-wrapped, so a single one still yields `*.{ts}`.
    expect(patterns[0]).toMatch(/\/node_modules\/@available-pictures\/ui\/\*\*\/\*\.\{ts\}$/);
  });

  it("expands the extensions into a brace glob", () => {
    const patterns = collectNotPatterns([target({ ui: ["ui"] })], ["ts", "tsx"], ROOT);

    expect(patterns).toHaveLength(1);
    expect(patterns[0]).toMatch(/\/node_modules\/ui\/\*\*\/\*\.\{ts,tsx\}$/);
  });

  it("uses POSIX separators", () => {
    const patterns = collectNotPatterns([target({ ui: ["ui"] })], ["ts"], ROOT);

    expect(patterns[0]).not.toContain("\\");
  });

  it("deduplicates a package referenced by several targets or import aliases", () => {
    const targets = [target({ ui: ["ui"], alias: ["ui"] }), target({ other: ["ui"] })];

    expect(collectNotPatterns(targets, ["ts"], ROOT)).toHaveLength(1);
  });

  it("returns nothing when no packages are configured", () => {
    expect(collectNotPatterns([target({})], ["ts"], ROOT)).toEqual([]);
  });
});

describe("updateCss", () => {
  let dir: string;
  let cssFile: string;
  let source: string;
  let notPattern: string;
  let log: Mock<(...args: unknown[]) => void>;

  function read() {
    return fs.readFileSync(cssFile, "utf8");
  }

  function createCss(content: string) {
    fs.mkdirSync(path.dirname(cssFile), { recursive: true });
    fs.writeFileSync(cssFile, content, "utf8");
  }

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "vtas-css-"));
    cssFile = path.join(dir, "src", "app.css");
    // Kept next to the CSS file so the generated relative paths stay short and readable.
    source = path.join(dir, "src", "ui", "Comp.mjs");
    notPattern = path.join(dir, "node_modules", "ui");
    log = vi.fn();
    createCss('@import "tailwindcss";');
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("appends the block when the file has none yet", () => {
    expect(updateCss(cssFile, [source], [], dir, log)).toBe(true);

    expect(read()).toBe(`@import "tailwindcss";\n${cssBlock(cssFile, [source], [], dir)}`);
  });

  it("writes both the negative and the positive entries", () => {
    updateCss(cssFile, [source], [notPattern], dir, log);

    expect(read()).toContain(`@source not "../node_modules/ui";`);
    expect(read()).toContain(`@source "./ui/Comp.mjs";`);
  });

  it("replaces an existing block instead of appending a second one", () => {
    updateCss(cssFile, [source], [], dir, log);
    updateCss(cssFile, [path.join(dir, "src", "ui", "Other.mjs")], [], dir, log);

    const written = read();

    // Counted by splitting: the marker contains `/*`, so it is not a usable RegExp source.
    expect(written.split(SOURCE_START)).toHaveLength(2);
    expect(written).toContain(`@source "./ui/Other.mjs";`);
    expect(written).not.toContain(`@source "./ui/Comp.mjs";`);
  });

  it("keeps the content around the block intact", () => {
    updateCss(cssFile, [source], [], dir, log);
    updateCss(cssFile, [], [], dir, log);

    expect(read()).toContain(`@import "tailwindcss";`);
  });

  it("reports no change and leaves the file untouched when the block is already current", () => {
    updateCss(cssFile, [source], [], dir, log);
    const afterFirstWrite = read();
    log.mockClear();

    expect(updateCss(cssFile, [source], [], dir, log)).toBe(false);
    expect(read()).toBe(afterFirstWrite);
    expect(log).toHaveBeenCalledWith("CSS UNCHANGED:", cssFile);
    expect(log).not.toHaveBeenCalledWith("CSS WRITTEN:", cssFile);
  });

  it("throws when the CSS file does not exist", () => {
    const missing = path.join(dir, "nope.css");

    expect(() => updateCss(missing, [source], [], dir, log)).toThrow(/CSS file does not exist/);
  });

  it("logs the entries it wrote", () => {
    updateCss(cssFile, [source], [notPattern], dir, log);

    expect(log).toHaveBeenCalledWith("CSS WRITTEN:", cssFile);
    expect(log).toHaveBeenCalledWith("Generated 1 @source not entries");
    expect(log).toHaveBeenCalledWith("Generated 1 @source entries");
    expect(log).toHaveBeenCalledWith("  ", "./ui/Comp.mjs");
  });
});
