import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Maintenance } from "./maintenance.class";
import { createMiddleware } from "./middleware";

/** Derived from the handler itself, so the test never has to import Astro's virtual module types. */
type Middleware = ReturnType<typeof createMiddleware>;
type Context = Parameters<Middleware>[0];

const MAINTENANCE_PATH = "/maintenance";

function createContext(pathname: string) {
  const rewritten = new Response("maintenance page", {
    status: 200,
    headers: { "x-marker": "from-rewrite" },
  });

  const rewrite = vi.fn(async () => rewritten);

  const context = {
    url: new URL(`https://example.com${pathname}`),
    rewrite,
    request: {
      headers: {
        get: (_header: string) => "",
      },
    },
  } as unknown as Context;

  return { context, rewrite, rewritten };
}

beforeEach(() => {
  Maintenance.set(false);
});

afterEach(() => {
  Maintenance.set(false);
  vi.restoreAllMocks();
});

describe("createMiddleware", () => {
  it("passes the request through while maintenance is off", async () => {
    const middleware = createMiddleware(MAINTENANCE_PATH);
    const { context, rewrite } = createContext("/about");
    const nextResponse = new Response("about");

    const result = await middleware(context, async () => nextResponse);

    expect(result).toBe(nextResponse);
    expect(rewrite).not.toHaveBeenCalled();
  });

  it("rewrites to the maintenance page with a 503 once maintenance is on", async () => {
    Maintenance.set(true);
    const middleware = createMiddleware(MAINTENANCE_PATH);
    const { context, rewrite } = createContext("/about");

    const result = await middleware(
      context,
      vi.fn(async () => new Response("about")),
    );

    expect(rewrite).toHaveBeenCalledWith(MAINTENANCE_PATH);
    expect(result).toBeInstanceOf(Response);
    expect(result?.status).toBe(503);
    // The body stream is shared with the rewritten response, so it can only be read once.
    expect(await result?.text()).toBe("maintenance page");
  });

  it("keeps the headers of the rewritten response", async () => {
    Maintenance.set(true);
    const middleware = createMiddleware(MAINTENANCE_PATH);
    const { context } = createContext("/about");

    const result = await middleware(
      context,
      vi.fn(async () => new Response("about")),
    );

    expect(result?.headers.get("x-marker")).toBe("from-rewrite");
  });

  it("does not rewrite a request that is already the maintenance page", async () => {
    Maintenance.set(true);
    const middleware = createMiddleware(MAINTENANCE_PATH);
    const { context, rewrite } = createContext(MAINTENANCE_PATH);
    const nextResponse = new Response("maintenance page");

    const result = await middleware(context, async () => nextResponse);

    expect(result).toBe(nextResponse);
    expect(rewrite).not.toHaveBeenCalled();
  });

  it("only matches the maintenance pathname exactly", async () => {
    Maintenance.set(true);
    const middleware = createMiddleware(MAINTENANCE_PATH);
    const { context, rewrite } = createContext("/maintenance/extra");

    await middleware(
      context,
      vi.fn(async () => new Response("next")),
    );

    expect(rewrite).toHaveBeenCalledWith(MAINTENANCE_PATH);
  });

  it("awaits the callback before deciding what to do", async () => {
    const order: string[] = [];

    const callback = vi.fn(async () => {
      order.push("callback");
    });

    const middleware = createMiddleware(MAINTENANCE_PATH, callback);
    const { context } = createContext("/about");

    await middleware(context, async () => {
      order.push("next");
      return new Response("next");
    });

    expect(callback).toHaveBeenCalledOnce();
    expect(order).toEqual(["callback", "next"]);
  });

  it("still serves the maintenance page when the callback itself turned maintenance on", async () => {
    const callback = vi.fn(() => Maintenance.set(true));
    const middleware = createMiddleware(MAINTENANCE_PATH, callback);
    const { context, rewrite } = createContext("/about");

    await middleware(
      context,
      vi.fn(async () => new Response("about")),
    );

    expect(rewrite).toHaveBeenCalledWith(MAINTENANCE_PATH);
  });

  it("does not call next() when it serves the maintenance page", async () => {
    Maintenance.set(true);
    const middleware = createMiddleware(MAINTENANCE_PATH);
    const { context } = createContext("/about");
    const next = vi.fn(async () => new Response("about"));

    await middleware(context, next);

    expect(next).not.toHaveBeenCalled();
  });

  it("works without a callback", async () => {
    Maintenance.set(false);
    const middleware = createMiddleware(MAINTENANCE_PATH);
    const { context } = createContext("/about");

    await expect(
      middleware(
        context,
        vi.fn(async () => new Response("about")),
      ),
    ).resolves.toBeInstanceOf(Response);
  });
});
