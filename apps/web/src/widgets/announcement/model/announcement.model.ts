import type * as React from "react";

import type { LocaleKey } from "@/shared/localization";
import type { Announcement } from "@packages/ui/announcement";

type AnnouncementData = NonNullable<React.ComponentProps<typeof Announcement>["data"]>;

export type AnnouncementModel = Omit<AnnouncementData, "title" | "description" | "actions"> & {
  title: LocaleKey;
  description?: LocaleKey;
  actions?: Array<
    Omit<NonNullable<AnnouncementData["actions"]>[number], "label"> & {
      label: LocaleKey;
    }
  >;
};
