import * as React from "react";

import { cn } from "@available-pictures/ui/lib/utils";

import type { Button } from "@available-pictures/ui/button";

type Props = {
  theme: string;
  size: React.ComponentProps<typeof Button>["size"];
  icons: Array<{ value: string; icon: React.ElementType }>;
};

const ICON_DEFAULT_CLASSNAME = "absolute my-auto mx-auto scale-0 rotate-90 transition-transform";

export function AnimatedThemeIcon({ theme, size, icons }: Props) {
  const sizeClassName = React.useMemo(() => {
    if (!size || ["default", "icon", "lg", "icon-lg"].includes(size)) {
      return "size-4";
    }

    if (["sm", "icon-sm"].includes(size)) {
      return "size-3.5";
    }

    if (["xs", "icon-xs"].includes(size)) {
      return "size-3";
    }

    return "size-4";
  }, [size]);

  return (
    <div data-icon="inline-start" className={cn("relative", sizeClassName)}>
      {icons.map(({ value, icon: Icon }) => (
        <Icon
          key={value}
          className={cn(ICON_DEFAULT_CLASSNAME, theme === value && "scale-100 rotate-0")}
        />
      ))}
    </div>
  );
}
