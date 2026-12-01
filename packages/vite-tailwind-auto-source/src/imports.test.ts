import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_OPTIONS } from "./constants";
import {
  collectForTarget,
  collectFromEntry,
  collectProjectImports,
  extractImports,
  findImportPackageRoot,
  packagePathForImport,
  packageRootFromNodeModules,
} from "./imports";

import type { ResolvedOptions, TailwindAutoSourceTarget } from "./types";

/**
 * Fixture layout, mimicking a monorepo with hoisted `node_modules` plus one nested install:
 *
 * ```
 * <root>/node_modules/@scope/ui/{package.json,dist/components/{Button,Card}.mjs}
 * <root>/node_modules/plain/{package.json,dist/components/Plain.mjs}
 * <root>/app/node_modules/nested/{package.json,dist/components/Nested.mjs}
 * <root>/app/src/{entry.ts,local.ts,types.d.ts}
 * ```
 */
let root: string;
let appSrc: string;
let uiRoot: string;
let plainRoot: string;
let nestedRoot: string;
let entryFile: string;
let localFile: string;

const OPTIONS: ResolvedOptions = { ...DEFAULT_OPTIONS };

const UI_TARGET: TailwindAutoSourceTarget = {
  src: "./app/src/index.css",
  packages: { "@scope/ui": ["@scope/ui"] },
};

function write(file: string, content = "") {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
}

beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "vtas-imports-"));
  appSrc = path.join(root, "app", "src");

  uiRoot = path.join(root, "node_modules", "@scope", "ui");
  plainRoot = path.join(root, "node_modules", "plain");
  nestedRoot = path.join(root, "app", "node_modules", "nested");

  for (const pkgRoot of [uiRoot, plainRoot, nestedRoot]) {
    write(path.join(pkgRoot, "package.json"), "{}");
  }

  for (const name of ["Button", "Card"]) {
    write(path.join(uiRoot, "dist", "components", `${name}.mjs`), "export default 1;");
  }
  write(path.join(plainRoot, "dist", "components", "Plain.mjs"), "export default 1;");
  write(path.join(nestedRoot, "dist", "components", "Nested.mjs"), "export default 1;");
  // A second layout, to prove `targetDir` / `targetExtension` are honoured.
  write(path.join(uiRoot, "build", "ui", "Button.js"), "export default 1;");

  entryFile = path.join(appSrc, "entry.ts");
  localFile = path.join(appSrc, "local.ts");

  write(entryFile, [`import { Button } from "@scope/ui/Button";`, `import "./local";`].join("\n"));
  write(localFile, [`import { Plain } from "plain/Plain";`].join("\n"));
  write(path.join(appSrc, "types.d.ts"), [`import { Card } from "@scope/ui/Card";`].join("\n"));
});

afterAll(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe("extractImports", () => {
  it("finds a default import", () => {
    expect(extractImports(`import Cookies from "js-cookie";`)).toEqual(["js-cookie"]);
  });

  it("finds a named import", () => {
    expect(extractImports(`import { createLogger, type LogLevel } from "vite";`)).toEqual(["vite"]);
  });

  it("finds a re-export", () => {
    expect(extractImports(`export { helper } from "./shared";`)).toEqual(["./shared"]);
  });

  it("finds a wildcard re-export", () => {
    expect(extractImports(`export * from "./theme.class";`)).toEqual(["./theme.class"]);
  });

  it("finds a dynamic import", () => {
    expect(extractImports(`const mod = await import("vite");`)).toEqual(["vite"]);
  });

  it("finds a CommonJS require", () => {
    expect(extractImports(`const fs = require("node:fs");`)).toEqual(["node:fs"]);
  });

  it("finds several specifiers across one file", () => {
    const code = [
      `import Cookies from "js-cookie";`,
      `import { defineConfig } from "vite";`,
      `const mod = await import("react");`,
      `export * from "./shared";`,
    ].join("\n");

    expect(extractImports(code).sort()).toEqual(["./shared", "js-cookie", "react", "vite"]);
  });

  it("keeps single quotes", () => {
    expect(extractImports(`import { defineConfig } from 'vitest/config';`)).toEqual([
      "vitest/config",
    ]);
  });

  it("deduplicates a specifier imported in several ways", () => {
    const code = [`import a from "x";`, `import b from "x";`, `import("x");`].join("\n");

    expect(extractImports(code)).toEqual(["x"]);
  });

  it("returns nothing for a file without imports", () => {
    expect(extractImports(`export const VALUE = 1;`)).toEqual([]);
    expect(extractImports("")).toEqual([]);
  });

  it("ignores a dynamic import whose specifier is not a literal", () => {
    expect(extractImports(`await import(someVariable);`)).toEqual([]);
  });

  it("finds a side-effect import that precedes a `from` import", () => {
    const code = [`import "./_debug";`, `import Cookies from "js-cookie";`].join("\n");

    expect(extractImports(code).sort()).toEqual(["./_debug", "js-cookie"]);
  });

  it("finds several side-effect imports separated by other statements", () => {
    const code = [`import "./a";`, `import "./b";`, `import Cookies from "js-cookie";`].join("\n");

    expect(extractImports(code).sort()).toEqual(["./a", "./b", "js-cookie"]);
  });

  it("still handles a multi-line named import", () => {
    const code = [`import {`, `  a,`, `  b,`, `} from "./multi";`].join("\n");

    expect(extractImports(code)).toEqual(["./multi"]);
  });
});

describe("packageRootFromNodeModules", () => {
  it("finds a hoisted package by walking up from the importer", () => {
    expect(packageRootFromNodeModules("plain", entryFile)).toBe(plainRoot);
  });

  it("handles a scoped package name", () => {
    expect(packageRootFromNodeModules("@scope/ui", entryFile)).toBe(uiRoot);
  });

  it("prefers the nearest install over the hoisted one", () => {
    // `nested` exists only under app/node_modules, and `plain` only at the root.
    expect(packageRootFromNodeModules("nested", entryFile)).toBe(nestedRoot);
  });

  it("returns null when the package is not installed anywhere up the tree", () => {
    expect(packageRootFromNodeModules("does-not-exist", entryFile)).toBeNull();
  });

  it("requires package.json, so an empty directory does not count as installed", () => {
    const empty = path.join(root, "node_modules", "empty-pkg");
    fs.mkdirSync(empty, { recursive: true });

    expect(packageRootFromNodeModules("empty-pkg", entryFile)).toBeNull();
  });
});

describe("findImportPackageRoot", () => {
  it("searches upward from the given directory", () => {
    expect(findImportPackageRoot(appSrc, "plain")).toBe(plainRoot);
  });

  it("returns null when the package is not installed", () => {
    expect(findImportPackageRoot(appSrc, "does-not-exist")).toBeNull();
  });
});

describe("packagePathForImport", () => {
  it("maps an import to the generated component of its target package", () => {
    const resolved = packagePathForImport("@scope/ui/Button", entryFile, UI_TARGET.packages, {});

    expect(resolved).toBe(path.join(uiRoot, "dist", "components", "Button.mjs"));
  });

  it("honours a custom targetDir and targetExtension", () => {
    const resolved = packagePathForImport("@scope/ui/Button", entryFile, UI_TARGET.packages, {
      targetDir: "build/ui",
      targetExtension: ".js",
    });

    expect(resolved).toBe(path.join(uiRoot, "build", "ui", "Button.js"));
  });

  it("ignores an import that matches no configured prefix", () => {
    expect(packagePathForImport("react", entryFile, UI_TARGET.packages, {})).toBeNull();
    expect(packagePathForImport("other/Thing", entryFile, UI_TARGET.packages, {})).toBeNull();
  });

  it("requires the import to name a component, not a bare package or a nested path", () => {
    expect(packagePathForImport("@scope/ui/", entryFile, UI_TARGET.packages, {})).toBeNull();
    expect(
      packagePathForImport("@scope/ui/deep/Thing", entryFile, UI_TARGET.packages, {}),
    ).toBeNull();
  });

  it("returns null when the generated component does not exist", () => {
    expect(packagePathForImport("@scope/ui/Missing", entryFile, UI_TARGET.packages, {})).toBeNull();
  });

  it("returns null when the target package is not installed", () => {
    const packages = { "@scope/ui": ["not-installed"] };

    expect(packagePathForImport("@scope/ui/Button", entryFile, packages, {})).toBeNull();
  });

  it("falls through to the next target package when the first has no such component", () => {
    const packages = { "@scope/ui": ["not-installed", "plain"] };

    // "plain" ships only Plain.mjs, so Button still cannot be resolved.
    expect(packagePathForImport("@scope/ui/Button", entryFile, packages, {})).toBeNull();
  });
});

describe("collectProjectImports", () => {
  it("collects every import of the project with its importer", () => {
    const refs = collectProjectImports(root, OPTIONS);

    expect(refs).toEqual(
      expect.arrayContaining([
        { source: "@scope/ui/Button", importer: entryFile },
        { source: "./local", importer: entryFile },
        { source: "plain/Plain", importer: localFile },
      ]),
    );
  });

  it("skips declaration files", () => {
    const sources = collectProjectImports(root, OPTIONS).map((ref) => ref.source);

    expect(sources).not.toContain("@scope/ui/Card");
  });

  it("does not descend into node_modules", () => {
    const importers = collectProjectImports(root, OPTIONS).map((ref) => ref.importer);

    expect(importers.every((importer) => !importer.includes("node_modules"))).toBe(true);
  });

  it("returns nothing for a project without sources", () => {
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), "vtas-empty-"));

    try {
      expect(collectProjectImports(empty, OPTIONS)).toEqual([]);
    } finally {
      fs.rmSync(empty, { recursive: true, force: true });
    }
  });
});

describe("collectForTarget", () => {
  // Built lazily: the fixture paths only exist once `beforeAll` has created them.
  const imports = () => [
    { source: "@scope/ui/Button", importer: entryFile },
    { source: "@scope/ui/Card", importer: entryFile },
    { source: "@scope/ui/Button", importer: localFile },
    { source: "plain/Plain", importer: localFile },
  ];

  it("collects the generated components a target depends on", () => {
    const collected = collectForTarget(imports(), UI_TARGET, OPTIONS);

    expect([...collected].sort()).toEqual([
      path.join(uiRoot, "dist", "components", "Button.mjs"),
      path.join(uiRoot, "dist", "components", "Card.mjs"),
    ]);
  });

  it("deduplicates a component imported from several files", () => {
    const collected = collectForTarget(imports(), UI_TARGET, OPTIONS);

    expect(collected.size).toBe(2);
  });

  it("ignores imports of other packages", () => {
    const collected = collectForTarget(imports(), UI_TARGET, OPTIONS);

    expect([...collected].some((file) => file.includes("plain"))).toBe(false);
  });

  it("returns an empty set when the target maps no packages", () => {
    const target: TailwindAutoSourceTarget = { src: "./a.css", packages: {} };

    expect(collectForTarget(imports(), target, OPTIONS).size).toBe(0);
  });
});

describe("collectFromEntry", () => {
  /** Resolves only the relative specifiers of the fixture. */
  const resolveLocal = vi.fn(async (source: string, importer: string) => {
    if (source === "./local" && importer === entryFile) {
      return localFile;
    }
    return null;
  });

  beforeEach(() => {
    resolveLocal.mockClear();
  });

  it("follows local imports and collects the mapped package sources", async () => {
    const log = vi.fn();
    const sources = await collectFromEntry(entryFile, UI_TARGET, OPTIONS, resolveLocal, log);

    expect(sources).toContain(path.join(uiRoot, "dist", "components", "Button.mjs"));
    expect(resolveLocal).toHaveBeenCalledWith("./local", entryFile);
  });

  it("does not descend into node_modules while walking the project", async () => {
    await collectFromEntry(entryFile, UI_TARGET, OPTIONS, resolveLocal, vi.fn());

    expect(resolveLocal).not.toHaveBeenCalledWith("@scope/ui/Button", entryFile);
  });

  it("survives a circular import", async () => {
    const a = path.join(appSrc, "a.ts");
    const b = path.join(appSrc, "b.ts");
    write(a, `import "./b";`);
    write(b, `import "./a";`);

    const resolve = vi.fn(async (source: string, importer: string) => {
      if (importer === a && source === "./b") {
        return b;
      }
      if (importer === b && source === "./a") {
        return a;
      }
      return null;
    });

    await expect(collectFromEntry(a, UI_TARGET, OPTIONS, resolve, vi.fn())).resolves.toBeInstanceOf(
      Set,
    );
  });

  it("skips a file that does not exist", async () => {
    const sources = await collectFromEntry(
      path.join(appSrc, "missing.ts"),
      UI_TARGET,
      OPTIONS,
      resolveLocal,
      vi.fn(),
    );

    expect(sources.size).toBe(0);
  });

  it("skips declaration files", async () => {
    const sources = await collectFromEntry(
      path.join(appSrc, "types.d.ts"),
      UI_TARGET,
      OPTIONS,
      resolveLocal,
      vi.fn(),
    );

    expect(sources.size).toBe(0);
  });

  it("logs when a mapped package has no generated component", async () => {
    write(path.join(appSrc, "missing-target.ts"), `import { X } from "@scope/ui/Ghost";`);

    const log = vi.fn();
    await collectFromEntry(
      path.join(appSrc, "missing-target.ts"),
      UI_TARGET,
      OPTIONS,
      resolveLocal,
      log,
    );

    expect(log).toHaveBeenCalledWith(
      "IMPORT FOUND BUT TARGET NOT FOUND:",
      path.join(appSrc, "missing-target.ts"),
      "=>",
      "@scope/ui/Ghost",
    );
  });

  it("logs the mapping it resolved", async () => {
    const log = vi.fn();

    await collectFromEntry(entryFile, UI_TARGET, OPTIONS, resolveLocal, log);

    expect(log).toHaveBeenCalledWith("IMPORT:", entryFile, "=>", "@scope/ui/Button");
    expect(log).toHaveBeenCalledWith(
      "SOURCE:",
      path.join(uiRoot, "dist", "components", "Button.mjs"),
    );
  });
});
