import { Config } from "@/shared/config";

import { AUTHOR_CONFIG_FILE, type AuthorModel } from "../model";

export type AuthorInfo = AuthorModel & { has: boolean };

export const Author = {
  get current(): Promise<AuthorInfo> {
    return Config.read<AuthorModel>(AUTHOR_CONFIG_FILE).then((author) => ({
      name: author?.name ?? "",
      url: author?.url ?? "",
      has: Boolean(author?.url && author?.name),
    }));
  },
};
