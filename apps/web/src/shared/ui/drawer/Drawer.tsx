import * as React from "react";

import { Button } from "@available-pictures/ui/button";
import {
  Drawer as DrawerPrimitive,
  DrawerClose as DrawerClosePrimitive,
  DrawerContent as DrawerContentPrimitive,
  DrawerTrigger as DrawerTriggerPrimitive,
} from "@available-pictures/ui/drawer";
import { useIsMobile } from "@available-pictures/ui/hooks/use-mobile";
import { cn } from "@available-pictures/ui/lib/utils";
import { useTranslation, withLocale, type PropsWithLocale } from "@packages/localization/frontend";

import { UI } from "@/shared/lib/ui.constants";

type DrawerContentProps = React.ComponentProps<"div">;

export function DrawerContent({ className, ...props }: DrawerContentProps) {
  return <div className={cn("flex-1 scroll-fade overflow-y-auto p-4", className)} {...props} />;
}

type DrawerOpenButtonProps = PropsWithLocale<React.ComponentProps<typeof Button>>;

export function DrawerOpenButtonProto({
  resources: _resources,
  lng,
  children,
  ...props
}: DrawerOpenButtonProps) {
  const { t } = useTranslation("drawer", { lng });

  const label = children ?? t("drawer:open");

  return <Button {...props}>{label}</Button>;
}

export const DrawerOpenButton = withLocale(DrawerOpenButtonProto);

type DrawerCloseButtonProps = PropsWithLocale<React.ComponentProps<typeof DrawerClosePrimitive>>;

export function DrawerCloseButtonProto({
  resources: _resources,
  lng,
  children,
  ...props
}: DrawerCloseButtonProps) {
  const { t } = useTranslation("drawer", { lng });

  const label = children ?? t("drawer:close");

  return <DrawerClosePrimitive render={<Button>{label}</Button>} {...props} />;
}

export const DrawerCloseButton = withLocale(DrawerCloseButtonProto);

type DrawerProps = React.ComponentProps<typeof DrawerPrimitive> &
  React.PropsWithChildren & { trigger: React.ReactElement | null };

/**
 * Responsive modal drawer with swipe behavior on mobile.
 *
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/}
 */
export function Drawer({
  trigger,
  children,
  swipeDirection = "left",
  onOpenChange,
  ...props
}: DrawerProps) {
  const [open, setOpen] = React.useState(false);
  const isMobile = useIsMobile();

  const ref = React.useRef<HTMLButtonElement>(null);

  const handleOpenChange = React.useCallback<NonNullable<DrawerProps["onOpenChange"]>>(
    (open, ...args) => {
      onOpenChange?.(open, ...args);

      window.setTimeout(() => ref.current?.blur(), UI.DRAWER.STATE.TIMEOUT);

      setOpen(open);
    },
    [onOpenChange],
  );

  return (
    <DrawerPrimitive
      open={open}
      onOpenChange={handleOpenChange}
      showSwipeHandle={isMobile}
      swipeDirection={isMobile ? "down" : swipeDirection}
      {...props}
    >
      {trigger ? <DrawerTriggerPrimitive ref={ref} render={trigger} /> : null}
      <DrawerContentPrimitive
        className={cn(
          // Base
          "m-2 after:content-none rounded-xl",
          // RTL
          "rtl:data-[swipe-direction=left]:[--closed-transform:translate3d(calc(100%+var(--drawer-inset,0px)+2px),0,0)]",
          "rtl:data-[swipe-direction=right]:[--closed-transform:translate3d(calc(-100%-var(--drawer-inset,0px)-2px),0,0)]",
        )}
      >
        {children}
      </DrawerContentPrimitive>
    </DrawerPrimitive>
  );
}
