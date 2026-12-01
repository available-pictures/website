import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  escapeRegExp,
  isDeclarationFile,
  normalize,
  relativePattern,
  relativeSourcePath,
  stripQueryAndHash,
  walk,
} from "./filesystem";

describe("normalize", () => {
  it("turns Windows separators into POSIX ones", () => {
    expect(normalize("C:\\project\\src\\app.css")).toBe("C:/project/src/app.css");
  });

  it("leaves an already normalized path untouched", () => {
    expect(normalize("C:/project/src/app.css")).toBe("C:/project/src/app.css");
  });

  it("handles an empty string", () => {
    expect(normalize("")).toBe("");
  });
});

describe("stripQueryAndHash", () => {
  it("removes a query string", () => {
    expect(stripQueryAndHash("/src/app.ts?raw")).toBe("/src/app.ts");
  });

  it("removes a hash fragment", () => {
    expect(stripQueryAndHash("/src/app.ts#L10")).toBe("/src/app.ts");
  });

  it("removes both, keeping only the first cut", () => {
    expect(stripQueryAndHash("/src/app.ts?raw#L10")).toBe("/src/app.ts");
  });

  it("returns an id without a suffix as is", () => {
    expect(stripQueryAndHash("/src/app.ts")).toBe("/src/app.ts");
  });
});

describe("escapeRegExp", () => {
  it("escapes the characters that would otherwise be special", () => {
    expect(escapeRegExp("a.b*c+d?e^f$g{h}i(j)k|l[m]n\\o")).toBe(
      "a\\.b\\*c\\+d\\?e\\^f\\$g\\{h\\}i\\(j\\)k\\|l\\[m\\]n\\\\o",
    );
  });

  it("leaves a plain string alone", () => {
    expect(escapeRegExp("plain text")).toBe("plain text");
  });

  it("produces a pattern that only matches the original string", () => {
    const escaped = escapeRegExp("/* block:start */");

    expect(new RegExp(escaped).test("/* block:start */")).toBe(true);
    expect(new RegExp(escaped).test("xx block:start xx")).toBe(false);
  });
});

describe("isDeclarationFile", () => {
  it.each(["a.d.ts", "a.d.mts", "a.d.cts", "NESTED/A.D.TS"])("detects %s", (file) => {
    expect(isDeclarationFile(file)).toBe(true);
  });

  it.each(["a.ts", "a.tsx", "d.ts", "a.d.js", "a.ts.d.tsx"])("ignores %s", (file) => {
    expect(isDeclarationFile(file)).toBe(false);
  });
});

describe("relativeSourcePath", () => {
  const dir = path.resolve("/project/src");

  it("makes a sibling path explicitly relative", () => {
    expect(relativeSourcePath(path.join(dir, "app.css"), path.join(dir, "Comp.mjs"))).toBe(
      "./Comp.mjs",
    );
  });

  it("walks up with .. when the source sits outside the CSS directory", () => {
    const cssFile = path.resolve("/project/src/app/app.css");

    expect(relativeSourcePath(cssFile, path.resolve("/project/src/ui/Comp.mjs"))).toBe(
      "../ui/Comp.mjs",
    );
  });

  it("emits POSIX separators on every platform", () => {
    const relative = relativeSourcePath(
      path.resolve("/project/src/app.css"),
      path.resolve("/project/src/ui/Comp.mjs"),
    );

    expect(relative).not.toContain("\\");
  });
});

describe("relativePattern", () => {
  const root = path.resolve("/project");
  const cssFile = path.join(root, "src", "app.css");

  it("resolves a root-relative pattern against the project root", () => {
    expect(relativePattern(cssFile, "src/ui", root)).toBe("./ui");
  });

  it("keeps an absolute pattern", () => {
    expect(relativePattern(cssFile, path.resolve("/project/src/ui"), root)).toBe("./ui");
  });

  it("walks up with .. for a pattern outside the CSS directory", () => {
    expect(relativePattern(cssFile, "node_modules/ui", root)).toBe("../node_modules/ui");
  });

  it("prefixes a sibling directory with ./", () => {
    const siblingCss = path.join(root, "index.css");

    expect(relativePattern(siblingCss, path.resolve("/project/src"), root)).toBe("./src");
  });
});

describe("walk", () => {
  let root: string;

  beforeAll(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "vtas-walk-"));

    fs.mkdirSync(path.join(root, "nested"));
    fs.mkdirSync(path.join(root, "node_modules", "dep"), { recursive: true });

    fs.writeFileSync(path.join(root, "a.ts"), "");
    fs.writeFileSync(path.join(root, "b.css"), "");
    fs.writeFileSync(path.join(root, "skip.txt"), "");
    fs.writeFileSync(path.join(root, "types.d.ts"), "");
    fs.writeFileSync(path.join(root, "nested", "c.tsx"), "");
    fs.writeFileSync(path.join(root, "node_modules", "dep", "e.ts"), "");
  });

  afterAll(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  function collect(include: RegExp, exclude?: RegExp) {
    const out: string[] = [];
    walk(root, { include, exclude }, out);
    return out.map((file) => normalize(path.relative(root, file)));
  }

  it("collects matching files recursively", () => {
    // Without an `exclude`, walk descends into everything it finds.
    expect(collect(/\.(ts|tsx)$/).sort()).toEqual([
      "a.ts",
      "nested/c.tsx",
      "node_modules/dep/e.ts",
    ]);
  });

  it("honours the include filter", () => {
    expect(collect(/\.css$/)).toEqual(["b.css"]);
  });

  it("skips declaration files", () => {
    expect(collect(/\.ts$/)).not.toContain("types.d.ts");
  });

  it("skips excluded directories", () => {
    expect(collect(/\.ts$/, /node_modules/)).not.toContain("node_modules/dep/e.ts");
  });

  it("does nothing for a directory that does not exist", () => {
    const out: string[] = [];
    walk(path.join(root, "missing"), { include: /\.ts$/ }, out);

    expect(out).toEqual([]);
  });
});
