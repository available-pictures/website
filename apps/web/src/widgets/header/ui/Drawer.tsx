import * as React from "react";

import {
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@available-pictures/ui/drawer";
import { formatTinykeysToAria, useShortcut } from "@packages/keyboard";
import { useTranslation, withLocale, type PropsWithLocale } from "@packages/localization/frontend";
import { Menu } from "lucide-react";

import { pressEscape } from "@/shared/lib/press-escape";
import {
  Drawer as DrawerShared,
  DrawerCloseButton,
  DrawerContent,
  DrawerOpenButton,
} from "@/shared/ui/drawer";

type DrawerProps = Omit<PropsWithLocale<React.ComponentProps<typeof DrawerShared>>, "trigger">;

const SHORTCUT = "Control+Slash";

function DrawerProto({ resources, lng, children, ...props }: DrawerProps) {
  const { t } = useTranslation("navigation", { lng });
  const ref = React.useRef<HTMLButtonElement>(null);

  const shortcuts = React.useMemo(
    () => ({
      [SHORTCUT]: () => pressEscape() && ref.current?.click(),
    }),
    [],
  );

  useShortcut(shortcuts);

  return (
    <DrawerShared
      {...props}
      trigger={
        <DrawerOpenButton
          ref={ref}
          aria-label={t("navigation:open")}
          aria-keyshortcuts={formatTinykeysToAria(SHORTCUT)}
          size="icon"
          className="flex"
          resources={resources}
          lng={lng}
        >
          <Menu />
        </DrawerOpenButton>
      }
    >
      <DrawerHeader>
        <DrawerTitle>{t("navigation:title")}</DrawerTitle>
        <DrawerDescription>{t("navigation:description")}</DrawerDescription>
      </DrawerHeader>
      <DrawerContent className="flex flex-col flex-1 scroll-fade overflow-y-auto gap-2">
        {children}
      </DrawerContent>
      <DrawerFooter>
        <DrawerCloseButton resources={resources} lng={lng} />
      </DrawerFooter>
    </DrawerShared>
  );
}

export const Drawer = withLocale(DrawerProto);
