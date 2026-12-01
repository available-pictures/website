import { describe, expect, it, vi } from "vitest";

import { getI18nResourcesFactory, initI18n, useTranslationFactory } from "./backend";

import type i18next from "i18next";
import type { Resource } from "i18next";

const RESOURCES: Resource = {
  en: {
    common: { title: "Hello", nested: { a: "1", b: "2" } },
    footer: { text: "Footer" },
  },
  fr: {
    common: { title: "Bonjour", nested: { a: "un" } },
  },
  es: {
    common: { title: "", nested: { a: "" } },
  },
};

const createFactory = () => getI18nResourcesFactory(RESOURCES, "en");

describe("getI18nResourcesFactory", () => {
  it("defaults to the fallback language", () => {
    expect(createFactory()(["common"])).toEqual({
      en: { common: { title: "Hello", nested: { a: "1", b: "2" } } },
    });
  });

  it("keeps the translation that is present in the target language", () => {
    expect(createFactory()(["common"], ["fr"])).toEqual({
      fr: { common: { title: "Bonjour", nested: { a: "un", b: "2" } } },
    });
  });

  it("keeps every namespace it is asked for", () => {
    expect(createFactory()(["common", "footer"], ["fr"])).toEqual({
      fr: { common: { title: "Bonjour", nested: { a: "un", b: "2" } }, footer: { text: "Footer" } },
    });
  });

  it("returns several languages at once", () => {
    const result = createFactory()(["common"], ["en", "fr"]);

    expect(Object.keys(result)).toEqual(["en", "fr"]);
  });

  it("falls back to the fallback language for a namespace the target language does not have", () => {
    expect(createFactory()(["footer"], ["fr"])).toEqual({
      fr: { footer: { text: "Footer" } },
    });
  });

  it("falls back to the fallback language for a language it does not know at all", () => {
    expect(createFactory()(["common"], ["de"])).toEqual({
      de: { common: { title: "Hello", nested: { a: "1", b: "2" } } },
    });
  });

  it("falls back for a language that has none of the requested namespaces", () => {
    expect(createFactory()(["common", "footer"], ["de"])).toEqual({
      de: {
        common: { title: "Hello", nested: { a: "1", b: "2" } },
        footer: { text: "Footer" },
      },
    });
  });

  it("keeps the target as is when the fallback language is missing too", () => {
    const factory = getI18nResourcesFactory(RESOURCES, "missing");

    expect(factory(["common"], ["fr"])).toEqual({ fr: { common: RESOURCES.fr?.common } });
  });

  it("treats an empty string as a missing translation", () => {
    expect(createFactory()(["common"], ["es"])).toEqual({
      es: { common: { title: "Hello", nested: { a: "1", b: "2" } } },
    });
  });

  it("merges nested objects key by key instead of replacing the whole branch", () => {
    const { common } = createFactory()(["common"], ["fr"]).fr as { common: { nested: object } };

    expect(common.nested).toEqual({ a: "un", b: "2" });
  });

  it("does not mutate the source resources", () => {
    createFactory()(["common"], ["fr", "es"]);

    expect(RESOURCES.fr?.common).toEqual({ title: "Bonjour", nested: { a: "un" } });
    expect(RESOURCES.en?.common).toEqual({ title: "Hello", nested: { a: "1", b: "2" } });
  });
});

describe("initI18n", () => {
  it("forwards the options to i18next and resolves with its result", async () => {
    const instance = { init: vi.fn(async () => "ready") } as unknown as typeof i18next;
    const options = { lng: "en", fallbackLng: "en" };

    await expect(initI18n(instance, options)).resolves.toBe("ready");
    expect(instance.init).toHaveBeenCalledWith(options);
  });

  it("rejects when i18next fails to initialize", async () => {
    const instance = {
      init: vi.fn(async () => {
        throw new Error("missing resources");
      }),
    } as unknown as typeof i18next;

    await expect(initI18n(instance, { lng: "en" })).rejects.toThrow("missing resources");
  });
});

describe("useTranslationFactory", () => {
  function createI18n() {
    return { t: vi.fn() } as unknown as typeof i18next;
  }

  it("passes the language and the namespaces to i18next", () => {
    const i18n = createI18n();
    const { t } = useTranslationFactory(i18n)("fr", ["common", "footer"]);

    t("title");

    expect(i18n.t).toHaveBeenCalledWith("title", {
      defaultValue: "title",
      lng: "fr",
      ns: ["common", "footer"],
    });
  });

  it("defaults to no namespaces", () => {
    const i18n = createI18n();
    const { t } = useTranslationFactory(i18n)("en");

    t("title");

    expect(i18n.t).toHaveBeenCalledWith("title", { defaultValue: "title", lng: "en", ns: [] });
  });

  it("merges the call options over the bound backend options", () => {
    const i18n = createI18n();
    const { t } = useTranslationFactory(i18n)("fr", ["common"]);

    t("title", { count: 2 });

    expect(i18n.t).toHaveBeenCalledWith("title", {
      defaultValue: "title",
      lng: "fr",
      ns: ["common"],
      count: 2,
    });
  });

  it("lets a call option override the bound language", () => {
    const i18n = createI18n();
    const { t } = useTranslationFactory(i18n)("fr", ["common"]);

    t("title", { lng: "en" });

    expect(i18n.t).toHaveBeenCalledWith("title", {
      defaultValue: "title",
      lng: "en",
      ns: ["common"],
    });
  });

  it("lets a call option override the default translation", () => {
    const i18n = createI18n();
    const { t } = useTranslationFactory(i18n)("fr", ["common"]);

    t("title", { defaultValue: "Missing title" });

    expect(i18n.t).toHaveBeenCalledWith("title", {
      defaultValue: "Missing title",
      lng: "fr",
      ns: ["common"],
    });
  });

  it("keeps the result of i18next", () => {
    const i18n = { t: vi.fn(() => "Bonjour") } as unknown as typeof i18next;
    const { t } = useTranslationFactory(i18n)("fr", ["common"]);

    expect(t("title")).toBe("Bonjour");
  });
});
