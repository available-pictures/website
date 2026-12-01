import * as React from "react";

import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@available-pictures/ui/dropdown-menu";
import { cn } from "@available-pictures/ui/lib/utils";
import { Separator } from "@available-pictures/ui/separator";

import { isSeparatorItem, isDefaultItem } from "./GroupWithFields.model";

import type { GroupItem } from "./GroupWithFields.model";

type DropdownGroupWithFieldsProps = {
  items: GroupItem[];
  value: string;
  onClick?: (event: React.MouseEvent) => void;
  onValueChange: (value: any) => void;
  className?: string;
};

export function DropdownGroupWithFields({
  items,
  value,
  onClick,
  onValueChange,
  className,
}: DropdownGroupWithFieldsProps) {
  return (
    <DropdownMenuRadioGroup
      value={value}
      onClick={onClick}
      onValueChange={onValueChange}
      className={cn("gap-2", className)}
    >
      {items.map((item, index) => {
        if (isSeparatorItem(item)) {
          const id = `dropdown-button-group-${index}`;

          return item.title ?? <Separator key={id} className="my-2" />;
        }

        if (isDefaultItem(item)) {
          return (
            <DropdownMenuRadioItem
              key={item.id}
              className="flex flex-col items-start gap-0"
              value={item.id}
            >
              {item.title}
              {item.description ? (
                <p className="text-xs text-muted-foreground">{item.description}</p>
              ) : null}
            </DropdownMenuRadioItem>
          );
        }

        throw new Error("Unknown item in DropdownGroupWithFields");
      })}
    </DropdownMenuRadioGroup>
  );
}
