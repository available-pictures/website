/// <reference types="astro/client" />

declare global {
  interface Window {
    development?: Development;
  }

  interface Development {
    debug: Debug;
  }

  interface Debug {}
}

export {};
