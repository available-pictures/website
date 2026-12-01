import * as React from "react";

import { Button } from "@available-pictures/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@available-pictures/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@available-pictures/ui/dropdown-menu";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@available-pictures/ui/field";
import { useIsMobile } from "@available-pictures/ui/hooks/use-mobile";
import { RadioGroup, RadioGroupItem } from "@available-pictures/ui/radio-group";
import { Separator } from "@available-pictures/ui/separator";
import { dispatchKeydownEvent, formatTinykeysToAria, useShortcut } from "@packages/keyboard";
import { ChevronDown } from "lucide-react";

export type SelectorItem<Value extends string> =
  | { type: "separator" }
  | { value: Value; title: React.ReactNode; description?: React.ReactNode };

export type SelectorProps<Value extends string> = Omit<
  React.ComponentProps<typeof Button>,
  "children" | "value" | "onChange"
> & {
  title: string;
  value: Value;
  items: SelectorItem<Value>[];
  onValueChange: (value: Value) => void;
  onOpenChange?: (open: boolean) => void;
  icon: React.ReactNode;
  currentLabel: React.ReactNode;
  shortcut: string;
};

/**
 * Returns the close-and-blur delay used by the selector for the current viewport.
 */
export function useSelectorTimeout() {
  return useIsMobile() ? 450 : 150;
}

/**
 * A controlled picker that uses a dropdown on desktop and a drawer on mobile.
 *
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/}
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/radio/}
 */
export function Selector<Value extends string>({
  title,
  value,
  items,
  onValueChange,
  onOpenChange,
  icon,
  currentLabel,
  shortcut,
  size = "icon",
  ...props
}: SelectorProps<Value>) {
  const isMobile = useIsMobile();
  const timeout = useSelectorTimeout();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();
  const expanded = !size || ["default", "sm", "xs", "lg"].includes(size);

  const changeOpen = React.useCallback(
    (next: boolean) => {
      setOpen(next);
      onOpenChange?.(next);
      if (!next) {
        window.setTimeout(() => ref.current?.blur(), timeout);
      }
    },
    [onOpenChange, timeout],
  );

  const shortcuts = React.useMemo(
    () => ({
      [shortcut]: () => dispatchKeydownEvent("Escape") && ref.current?.click(),
    }),
    [shortcut],
  );
  useShortcut(shortcuts);

  const selectValue = (next: string) => {
    const item = items.find((item) => "value" in item && item.value === next);
    if (!item || !("value" in item)) {
      throw new Error(`Unknown selector value: ${next}`);
    }
    changeOpen(false);
    onValueChange(item.value);
  };

  const closeOnClick = () => dispatchKeydownEvent("Escape");
  const trigger = (
    <Button
      ref={ref}
      aria-keyshortcuts={formatTinykeysToAria(shortcut)}
      aria-label={title}
      variant="ghost"
      size={size}
      {...props}
    >
      {icon}
      {expanded ? currentLabel : null}
      {expanded ? <ChevronDown data-icon="inline-end" /> : null}
    </Button>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={changeOpen} showSwipeHandle swipeDirection="down">
        <DrawerTrigger render={trigger} />
        <DrawerContent className="m-2 after:content-none rounded-xl">
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
          </DrawerHeader>
          <div className="flex-1 scroll-fade overflow-y-auto p-4">
            <RadioGroup className="gap-2" value={value} onValueChange={selectValue}>
              {items.map((item, index) =>
                "value" in item ? (
                  <FieldLabel
                    tabIndex={-1}
                    key={item.value}
                    className="relative"
                    onClick={closeOnClick}
                  >
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle className="flex items-center gap-2">{item.title}</FieldTitle>
                        {item.description ? (
                          <FieldDescription>{item.description}</FieldDescription>
                        ) : null}
                      </FieldContent>
                      <RadioGroupItem
                        value={item.value}
                        id={`${id}-${item.value}`}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.currentTarget.click();
                          }
                        }}
                      />
                    </Field>
                  </FieldLabel>
                ) : (
                  <Separator key={`separator-${index}`} />
                ),
              )}
            </RadioGroup>
          </div>
          <DrawerFooter />
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={changeOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align="end" side="bottom" className="min-w-fit w-auto">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{title}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            className="gap-2"
            value={value}
            onClick={closeOnClick}
            onValueChange={selectValue}
          >
            {items.map((item, index) =>
              "value" in item ? (
                <DropdownMenuRadioItem
                  key={item.value}
                  value={item.value}
                  className="flex flex-col items-start gap-0"
                >
                  {item.title}
                  {item.description ? (
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  ) : null}
                </DropdownMenuRadioItem>
              ) : (
                <Separator key={`separator-${index}`} className="my-2" />
              ),
            )}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
