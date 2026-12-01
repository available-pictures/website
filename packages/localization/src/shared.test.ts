import { describe, expect, it } from "vitest";

import { convertLanguageCodeToISO, convertLanguageCodeToOpenGraph } from "./shared";

describe("convertLanguageCodeToOpenGraph", () => {
  it("leaves a bare language alone", () => {
    expect(convertLanguageCodeToOpenGraph("en")).toBe("en");
  });

  it("turns a region into the Open Graph underscore form", () => {
    expect(convertLanguageCodeToOpenGraph("pt-BR")).toBe("pt_BR");
    expect(convertLanguageCodeToOpenGraph("en-US")).toBe("en_US");
  });

  it("replaces only the first hyphen, so a script subtag keeps its separator", () => {
    // Documented quirk: `String.replace` with a string pattern is not global.
    expect(convertLanguageCodeToOpenGraph("zh-Hans-CN")).toBe("zh_Hans-CN");
  });

  it("passes an already converted code through unchanged", () => {
    expect(convertLanguageCodeToOpenGraph("pt_BR")).toBe("pt_BR");
  });
});

describe("convertLanguageCodeToISO", () => {
  it("reduces a locale to its ISO 639-1 language", () => {
    expect(convertLanguageCodeToISO("en")).toBe("en");
    expect(convertLanguageCodeToISO("pt-BR")).toBe("pt");
    expect(convertLanguageCodeToISO("zh-Hans-CN")).toBe("zh");
  });

  it.each(["", "!!!", "123"])("returns undefined for the invalid locale %o", (locale) => {
    expect(convertLanguageCodeToISO(locale)).toBeUndefined();
  });
});
