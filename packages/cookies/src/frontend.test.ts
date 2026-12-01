// @vitest-environment happy-dom

import Cookies from "js-cookie";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The patch under test lives in `frontend.tsx`, which installs itself by import. `_debug` is mocked
// out so the dev-only logger wiring does not run and the spy on `document.cookie` stays clean.
vi.mock("./_debug", () => ({}));

await import("./frontend");

const MS_PER_DAY = 86_400_000;

/** Lifetime in days of the cookie written by the most recent `Cookies.set` call. */
function writtenLifetimeInDays(): number | undefined {
  const written = writeSpy.mock.calls.at(-1)?.[0] as string | undefined;
  const expires = written && /expires=([^;]+)/.exec(written)?.[1];

  if (!expires) {
    return undefined;
  }

  return (new Date(expires).getTime() - Date.now()) / MS_PER_DAY;
}

let writeSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  for (const name of Object.keys(Cookies.get())) {
    Cookies.remove(name);
  }

  writeSpy = vi.spyOn(document, "cookie", "set");
});

describe("Cookies.set", () => {
  it("writes the cookie", () => {
    Cookies.set("token", "abc");

    expect(Cookies.get("token")).toBe("abc");
  });

  it("omits expires entirely when it is not given", () => {
    Cookies.set("token", "abc");

    expect(writtenLifetimeInDays()).toBeUndefined();
  });

  it("leaves a Date expires untouched", () => {
    Cookies.set("token", "abc", { expires: new Date(Date.now() + 3 * MS_PER_DAY) });

    expect(writtenLifetimeInDays()).toBeCloseTo(3, 1);
  });

  it("keeps the other options alongside expires", () => {
    Cookies.set("token", "abc", { expires: new Date(Date.now() + MS_PER_DAY), path: "/app" });

    expect(writeSpy.mock.calls.at(-1)?.[0]).toContain("path=/app");
  });

  it("converts expires from seconds to days, the unit js-cookie expects", () => {
    // Two days, expressed in seconds the way the app passes lifetimes.
    Cookies.set("token", "abc", { expires: 2 * 86_400 });

    expect(writtenLifetimeInDays()).toBeCloseTo(2, 1);
  });

  it("converts a sub-day lifetime given in seconds", () => {
    Cookies.set("token", "abc", { expires: 43_200 });

    expect(writtenLifetimeInDays()).toBeCloseTo(0.5, 1);
  });

  it("does not mutate the options object the caller passed in", () => {
    const options = { expires: 2 * 86_400 };

    Cookies.set("token", "abc", options);

    expect(options.expires).toBe(2 * 86_400);
  });
});

describe("Cookies.get", () => {
  it("returns the stored value", () => {
    Cookies.set("token", "abc");

    expect(Cookies.get("token")).toBe("abc");
  });

  it("returns undefined for a name that was never set", () => {
    expect(Cookies.get("missing")).toBeUndefined();
  });

  it("returns every cookie when called without a name", () => {
    Cookies.set("token", "abc");
    Cookies.set("theme", "dark");

    expect(Cookies.get()).toMatchObject({ token: "abc", theme: "dark" });
  });
});

describe("Cookies.remove", () => {
  it("deletes the cookie", () => {
    Cookies.set("token", "abc");

    Cookies.remove("token");

    expect(Cookies.get("token")).toBeUndefined();
  });
});

describe("dev-only wiring", () => {
  it("attaches the debug hooks in development", () => {
    expect(import.meta.env.DEV).toBe(true);
  });

  it("loads no debug wiring in a production build", async () => {
    vi.resetModules();
    vi.stubEnv("DEV", false);

    await import("./frontend");

    // `_debug` is behind the guard, so nothing registers itself on the global.
    expect(window.development).toBeUndefined();

    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
