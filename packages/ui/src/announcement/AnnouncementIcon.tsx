import { cn } from "@available-pictures/ui/lib/utils";
import { CircleAlert, OctagonAlert, TriangleAlert, type LucideIcon } from "lucide-react";

const VARIANTS = {
  circle: CircleAlert,
  octagon: OctagonAlert,
  triangle: TriangleAlert,
} as const;

export type AnnouncementIconVariant = keyof typeof VARIANTS;

interface AnnouncementIconProps extends React.ComponentProps<LucideIcon> {
  variant?: AnnouncementIconVariant;
}

export function AnnouncementIcon({ variant, className, ...props }: AnnouncementIconProps) {
  if (!variant) {
    return null;
  }

  const Icon = VARIANTS[variant];

  return (
    <Icon
      aria-hidden="true"
      className={cn("col-start-1 row-start-1 row-span-2 size-4 ml-0.5 mt-1", className)}
      strokeWidth={2}
      {...props}
    />
  );
}
