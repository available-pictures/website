/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly BUILD_APP_USE_FS: boolean | null;
  readonly BUILD_APP_USE_LLM: boolean | null;
  readonly PORT: number | null;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
