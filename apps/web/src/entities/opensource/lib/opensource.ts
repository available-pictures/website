import { Config } from "@/shared/config";

import { OPEN_SOURCE_CONFIG_FILE, type OpenSourceModel } from "../model";

import type { LocaleKey } from "@/shared/localization";

type OpenSourceInfo = OpenSourceModel & { has: boolean; title: LocaleKey; description: LocaleKey };

const openSource = await Config.read<OpenSourceModel>(OPEN_SOURCE_CONFIG_FILE);

const title = "navigation:opensource.title";
const description = "navigation:opensource.description";
const has = Boolean(openSource?.url && openSource?.name);

export const OpenSource = {
  ...openSource,
  title,
  description,
  has,
} as OpenSourceInfo;
