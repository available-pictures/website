import cyrillic from "@fontsource-variable/geist/files/geist-cyrillic-wght-normal.woff2?arraybuffer";
import latin from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?arraybuffer";

/**
 * Asian fonts requires import massive subchars font-files, that adds in server 10+ Mb.
 * Arabic fonts requires import massive font-files, that adds in server 1+ Mb.
 * For Arabic and Asian language requires fallback to any other supported language currently.
 */
export default {
  Geist: latin,
  "Geist Cyrillic": cyrillic,
};
