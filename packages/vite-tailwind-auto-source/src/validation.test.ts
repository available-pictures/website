import { describe, expect, it } from "vitest";

import { validateTargets } from "./validation";

const VALID_TARGET = {
  src: "./apps/web/src/styles/index.css",
  entry: "./apps/web/src/main.tsx",
  packages: { "@available-pictures/ui": ["@available-pictures/ui"] },
};

describe("validateTargets", () => {
  it("accepts a valid configuration", () => {
    expect(() => validateTargets([VALID_TARGET])).not.toThrow();
  });

  it("accepts a target without the optional entry", () => {
    expect(() => validateTargets([{ src: "./a.css", packages: { ui: ["ui"] } }])).not.toThrow();
  });

  it("accepts several targets at once", () => {
    expect(() =>
      validateTargets([VALID_TARGET, { src: "./b.css", packages: { ui: ["ui"] } }]),
    ).not.toThrow();
  });

  it.each([
    ["a non-array", { src: "./a.css", packages: {} }],
    ["a string", "./a.css"],
    ["null", null],
    ["undefined", undefined],
  ])("rejects %s", (_label, targets) => {
    expect(() => validateTargets(targets)).toThrow(/non-empty array/);
  });

  it("rejects an empty array", () => {
    expect(() => validateTargets([])).toThrow(/non-empty array/);
  });

  it("rejects a non-object target and points at its index", () => {
    expect(() => validateTargets([VALID_TARGET, "oops"])).toThrow(/targets\[1\] must be an object/);
  });

  it("rejects a null target", () => {
    expect(() => validateTargets([null])).toThrow(/targets\[0\] must be an object/);
  });

  it.each([
    ["a missing src", { packages: { ui: ["ui"] } }],
    ["a non-string src", { src: 42, packages: { ui: ["ui"] } }],
    ["an empty src", { src: "", packages: { ui: ["ui"] } }],
  ])("rejects %s", (_label, target) => {
    expect(() => validateTargets([target])).toThrow(/targets\[0\]\.src must be a non-empty string/);
  });

  it.each([
    ["an empty entry", { ...VALID_TARGET, entry: "" }],
    ["a non-string entry", { ...VALID_TARGET, entry: 7 }],
  ])("rejects %s", (_label, target) => {
    expect(() => validateTargets([target])).toThrow(/entry must be a non-empty string/);
  });

  it.each([
    ["a missing packages map", { src: "./a.css" }],
    ["a string packages map", { src: "./a.css", packages: "ui" }],
    ["an array packages map", { src: "./a.css", packages: ["ui"] }],
    ["a null packages map", { src: "./a.css", packages: null }],
  ])("rejects %s", (_label, target) => {
    expect(() => validateTargets([target])).toThrow(/packages must be a/);
  });

  it("accepts an empty packages map, which simply maps nothing", () => {
    expect(() => validateTargets([{ src: "./a.css", packages: {} }])).not.toThrow();
  });

  it("rejects an empty array of target packages and names the import", () => {
    const target = { src: "./a.css", packages: { "@available-pictures/ui": [] } };

    expect(() => validateTargets([target])).toThrow(
      /packages\["@available-pictures\/ui"\] must be a non-empty array/,
    );
  });

  it.each([[42], [null], [""], [undefined]])(
    "rejects a non-string package name (%s)",
    (pkg: unknown) => {
      const target = { src: "./a.css", packages: { ui: [pkg] } };

      expect(() => validateTargets([target])).toThrow(/contains a non-string package name/);
    },
  );

  it("reports the index of the offending target, not just the first one", () => {
    const targets = [VALID_TARGET, VALID_TARGET, { src: "", packages: { ui: ["ui"] } }];

    expect(() => validateTargets(targets)).toThrow(/targets\[2\]\.src/);
  });
});
