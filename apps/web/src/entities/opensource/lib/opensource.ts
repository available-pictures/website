import { Config } from "@/shared/config";

import { OPEN_SOURCE_CONFIG_FILE, type OpenSourceModel } from "../model";

import type { LocaleKey } from "@/shared/localization";

export type OpenSourceInfo = OpenSourceModel & {
  has: boolean;
  title: LocaleKey;
  description: LocaleKey;
};

const title = "navigation:opensource.title";
const description = "navigation:opensource.description";

export const OpenSource = {
  get current(): Promise<OpenSourceInfo> {
    return Config.read<OpenSourceModel>(OPEN_SOURCE_CONFIG_FILE).then((openSource) => ({
      name: openSource?.name ?? "",
      url: openSource?.url ?? "",
      title,
      description,
      has: Boolean(openSource?.url && openSource?.name),
    }));
  },
};
