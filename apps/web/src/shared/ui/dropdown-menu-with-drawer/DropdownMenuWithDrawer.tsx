import * as React from "react";

import { DrawerFooter, DrawerHeader, DrawerTitle } from "@available-pictures/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@available-pictures/ui/dropdown-menu";
import { useIsMobile } from "@available-pictures/ui/hooks/use-mobile";

import { UI } from "@/shared/lib/ui.constants";
import { Drawer, DrawerContent } from "@/shared/ui/drawer";

import type { PropsWithLocale } from "@packages/localization/frontend";

type DropdownMenuWithDrawerProps = PropsWithLocale<{
  trigger: React.ReactElement;
  title: React.ReactNode;

  drawer: {
    content: React.ReactNode;
    footer?: React.ReactNode;
  };

  dropdown: {
    content: React.ReactNode;
  } & Pick<React.ComponentProps<typeof DropdownMenuContent>, "align" | "side">;
}> &
  React.ComponentProps<typeof Drawer> &
  React.ComponentProps<typeof DropdownMenu>;

export function useDropdownMenuWithDrawerTimeout() {
  const isMobile = useIsMobile();

  return isMobile ? UI.DRAWER.STATE.TIMEOUT : UI.MENU.STATE.TIMEOUT;
}

/**
 * Shows the same action group as a dropdown on desktop and a drawer on mobile.
 *
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/}
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/}
 */
export function DropdownMenuWithDrawer({
  drawer,
  dropdown,
  open = false,
  title,
  trigger,
  onOpenChange,
  ...props
}: DropdownMenuWithDrawerProps) {
  const isMobile = useIsMobile();

  const [opened, setOpened] = React.useState(open);

  const handleOpenChange: DropdownMenuWithDrawerProps["onOpenChange"] = React.useCallback(
    (...args) => {
      const [open, ...rest] = args as Parameters<
        Required<DropdownMenuWithDrawerProps>["onOpenChange"]
      >;

      onOpenChange?.(open, ...rest);
      setOpened(open);
    },
    [onOpenChange, setOpened],
  );

  if (isMobile) {
    return (
      <Drawer open={opened} trigger={trigger} onOpenChange={handleOpenChange} {...props}>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>

        <DrawerContent>{drawer.content}</DrawerContent>

        <DrawerFooter>{drawer.footer}</DrawerFooter>
      </Drawer>
    );
  }

  return (
    <DropdownMenu open={opened} onOpenChange={handleOpenChange} {...props}>
      <DropdownMenuTrigger render={trigger} />

      <DropdownMenuContent align={dropdown.align} side={dropdown.side} className="min-w-fit w-auto">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{title}</DropdownMenuLabel>

          {dropdown.content}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
