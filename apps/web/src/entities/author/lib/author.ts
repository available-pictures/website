import { Config } from "@/shared/config";

import { AUTHOR_CONFIG_FILE, type AuthorModel } from "../model";

type AuthorInfo = AuthorModel & { has: boolean };

const author = await Config.read<AuthorModel>(AUTHOR_CONFIG_FILE);

const has = Boolean(author?.url && author?.name);

export const Author = {
  ...author,
  has,
} as AuthorInfo;
