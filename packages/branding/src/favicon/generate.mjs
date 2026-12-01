import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUTPUT = path.resolve(import.meta.dirname, "..", "src", "favicon");
const SOURCE = path.join(OUTPUT, "favicon.svg");
const STYLE = /<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g;
const DARK_MEDIA =
  /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)\s*\{((?:\s*[^{}]+\{[^{}]*\})+)\s*\}/g;
const PNGS = [
  ["android-chrome-192x192.png", 192],
  ["android-chrome-512x512.png", 512],
  ["apple-touch-icon.png", 180],
  ["favicon-16x16.png", 16],
  ["favicon-32x32.png", 32],
];

export function generateThemedSvgs(source) {
  const styles = [...source.matchAll(STYLE)];
  if (styles.length !== 1) {
    throw new Error("Favicon source must contain exactly one style element.");
  }

  const [style, rules] = styles[0];
  const darkMedia = [...rules.matchAll(DARK_MEDIA)];
  if (darkMedia.length !== 1) {
    throw new Error("Favicon source must contain exactly one supported dark color-scheme rule.");
  }

  const [media, darkRules] = darkMedia[0];
  return {
    light: source.replace(style, style.replace(media, "")),
    dark: source.replace(style, style.replace(media, darkRules)),
  };
}

if (import.meta.main) {
  const source = (await readFile(SOURCE, "utf8")).replace(/\r\n/g, "\n");
  const { light, dark } = generateThemedSvgs(source);
  const svgFiles = [
    ["favicon.light.svg", light],
    ["favicon.dark.svg", dark],
  ];

  await Promise.all(svgFiles.map(([name, svg]) => writeFile(path.join(OUTPUT, name), svg)));

  const pngs = await Promise.all(
    PNGS.map(async ([name, size]) => {
      const png = await sharp(Buffer.from(light)).resize(size, size).png().toBuffer();
      await writeFile(path.join(OUTPUT, name), png);
      return { size, png };
    }),
  );

  const iconImages = pngs.filter(({ size }) => size === 16 || size === 32);
  const header = Buffer.alloc(6 + iconImages.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(iconImages.length, 4);
  let offset = header.length;
  for (const [index, { size, png }] of iconImages.entries()) {
    const entry = 6 + index * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  }
  await writeFile(
    path.join(OUTPUT, "favicon.ico"),
    Buffer.concat([header, ...iconImages.map(({ png }) => png)]),
  );
}
