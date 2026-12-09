import { describe, expect, it } from "vitest";

import { generateFullVersion } from "./version";

describe("generateFullVersion", () => {
  it("formats app version, root codename, and app hash", () => {
    expect(generateFullVersion("0.1.0", "Baseline", "abc1234")).toBe(
      'Version: 0.1.0 "Baseline" (abc1234)',
    );
  });

  it("uses the fallback when the app has no version", () => {
    expect(generateFullVersion(undefined as any, undefined, undefined)).toBe("Version: NO_VERSION");
  });
});
