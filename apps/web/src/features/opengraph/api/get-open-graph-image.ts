import { Renderer } from "@takumi-rs/core";
import { fromJsx } from "@takumi-rs/helpers/jsx";

import { ERROR_PAGE } from "@/entities/route";
import { Config } from "@/shared/config";

import { getImage } from "../lib/get-image";
import { DIMENSIONS, LOGO_PATH, OPENGRAPH_OPTIONS, RESPONSE_OPTIONS } from "../model";
import FONTS from "../model/fonts";
import { Placeholder } from "../ui";

import type { APIRoute } from "astro";

function once<T>(fn: () => Promise<T>): () => Promise<T> {
  let promise: Promise<T> | null = null;

  return () => {
    if (!promise) {
      promise = fn().catch((err) => {
        promise = null;
        throw err;
      });
    }
    return promise;
  };
}

const renderer = new Renderer();

const prepare = once(async () => {
  for (const [name, data] of Object.entries(FONTS)) {
    await renderer.registerFont({
      name,
      data: () => data,
    });
  }
});

export const getOpenGraphImage: APIRoute = async (context) => {
  const { requests } = await Config.main();

  if (!requests?.og) {
    return context.rewrite(ERROR_PAGE[404]);
  }

  await prepare();

  const logo = await getImage(new URL(LOGO_PATH, context.url.origin), { type: "png" });

  const title = context.url.searchParams.get("title") || "";
  const description = context.url.searchParams.get("description") || undefined;

  const { node } = await fromJsx(Placeholder({ title, description, logo }));
  const image = await renderer.render(node, {
    ...DIMENSIONS,
    ...OPENGRAPH_OPTIONS,
  });

  return new Response(image, RESPONSE_OPTIONS);
};
