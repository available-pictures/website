import * as React from "react";

import {
  FieldLabel,
  Field,
  FieldContent,
  FieldTitle,
  FieldDescription,
} from "@available-pictures/ui/field";
import { cn } from "@available-pictures/ui/lib/utils";
import { RadioGroup, RadioGroupItem } from "@available-pictures/ui/radio-group";
import { Separator } from "@available-pictures/ui/separator";

type BaseItem = {
  id: string;
};

type SeparatorItem = {
  title?: React.ReactNode;
  type: "separator";
};

type DefaultItem = BaseItem & {
  title: React.ReactNode;
  description?: React.ReactNode;
  type?: "default";
};

type GroupItem = DefaultItem | SeparatorItem;

type RadioGroupWithFieldsProps = React.ComponentProps<typeof RadioGroup> &
  Pick<React.ComponentProps<typeof FieldLabel>, "onClick"> & {
    items: GroupItem[];
    disableKeyboard?: boolean;
    renderLinkItem?: (item: DefaultItem) => React.ReactNode;
  };

type Group = {
  separator: (BaseItem & SeparatorItem) | null;
  items: DefaultItem[];
};

function useGroups(items: GroupItem[]): Group[] {
  return React.useMemo(
    () =>
      items.reduce<Group[]>((acc, item) => {
        if (isSeparatorItem(item)) {
          acc.push({ separator: { ...item, id: `separator-${acc.length}` }, items: [] });
          return acc;
        }

        if (isDefaultItem(item)) {
          if (acc.length === 0) {
            acc.push({ separator: null, items: [] });
          }

          acc[acc.length - 1].items.push(item);
          return acc;
        }

        throw new Error("Unknown item in useGroups hook");
      }, []),
    [items],
  );
}

const isSeparatorItem = (item: GroupItem): item is SeparatorItem => item.type === "separator";
const isDefaultItem = (item: GroupItem): item is DefaultItem =>
  item.type === "default" || !item.type;

export function RadioGroupWithFields({
  items,
  className,
  disableKeyboard,
  renderLinkItem,
  onKeyDownCapture,
  onClick,
  ...props
}: RadioGroupWithFieldsProps) {
  const handleKeyDownCapture = React.useCallback<
    NonNullable<RadioGroupWithFieldsProps["onKeyDownCapture"]>
  >(
    (event) => {
      if (disableKeyboard && event.key.startsWith("Arrow")) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      onKeyDownCapture?.(event);
    },
    [disableKeyboard, onKeyDownCapture],
  );

  const handleKeyDown = React.useCallback<
    NonNullable<React.ComponentProps<typeof RadioGroupItem>["onKeyDown"]>
  >((event) => {
    if (!(event.target instanceof HTMLElement)) {
      return;
    }

    if (event.key !== "Enter") {
      return;
    }

    event.target.click();
  }, []);

  const groups = useGroups(items);

  return (
    <RadioGroup
      className={cn("gap-2", className)}
      onKeyDownCapture={handleKeyDownCapture}
      {...props}
    >
      {groups.map((group, index) => {
        const id = group.separator?.id ?? `radio-button-group-${index}`;

        return (
          <section key={id} aria-labelledby={id} className="flex flex-col gap-2">
            {group.separator ? (
              group.separator.title ? (
                <h1 id={id} className="ltr:ml-2.5 rtl:mr-2.5">
                  {group.separator.title}
                </h1>
              ) : (
                <Separator />
              )
            ) : null}

            <div className="flex flex-col gap-2">
              {group.items.map((item) => (
                <FieldLabel tabIndex={-1} key={item.id} className="relative" onClick={onClick}>
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle className="flex items-center gap-2">{item.title}</FieldTitle>
                      {item.description ? (
                        <FieldDescription>{item.description}</FieldDescription>
                      ) : null}
                    </FieldContent>
                    <RadioGroupItem
                      tabIndex={renderLinkItem ? -1 : 0}
                      className={cn({ "opacity-0": renderLinkItem })}
                      value={item.id}
                      id={item.id}
                      onKeyDown={handleKeyDown}
                    />
                  </Field>
                  {renderLinkItem ? renderLinkItem(item) : null}
                </FieldLabel>
              ))}
            </div>
          </section>
        );
      })}
    </RadioGroup>
  );
}
