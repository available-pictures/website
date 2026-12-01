/// <reference types="astro/client" />
declare namespace App {
  interface Locals {
    requestId: string;
    localization: {
      language: Language;
      direction: Direction;
      variant: FontVariant;
    };
    theme: ThemeValue;
  }
}
