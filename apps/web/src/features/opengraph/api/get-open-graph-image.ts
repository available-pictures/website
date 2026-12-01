import { Renderer } from "@takumi-rs/core";
import { fromJsx } from "@takumi-rs/helpers/jsx";
import sharp from "sharp";

import { ERROR_PAGE } from "@/entities/route";
import { Config } from "@/shared/config";

import { getImage } from "../lib/get-image";
import { DIMENSIONS, OPENGRAPH_JPEG_OPTIONS, LOGO_PATH, RESPONSE_OPTIONS } from "../model";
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
  const input = await renderer.render(node, DIMENSIONS);
  const image = await sharp(Buffer.from(input)).jpeg(OPENGRAPH_JPEG_OPTIONS).toBuffer();

  return new Response(image, RESPONSE_OPTIONS);
};
