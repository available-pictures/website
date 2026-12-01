import type * as React from "react";

import type { LocaleKey } from "@/shared/localization";
import type { Badge } from "@available-pictures/ui/badge";

export type SpotlightModel = Pick<React.ComponentProps<typeof Badge>, "variant"> & {
  enabled: boolean;
  label: LocaleKey;
  url: string;
};
