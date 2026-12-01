import type { LocaleKey } from "@/shared/localization";

export type Route = {
  path: string;
  title: LocaleKey;
  description?: LocaleKey;
  image?: string;
  meta?: {
    title: LocaleKey;
    description?: LocaleKey;
  };
};

export type Routes = Record<string, Route[]>;
