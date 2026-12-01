import * as React from "react";

import { CardContent, CardDescription, CardHeader, CardTitle } from "@available-pictures/ui/card";
import { cn } from "@available-pictures/ui/lib/utils";

import { PreviewImage } from "@/shared/ui/preview-image";

type ProjectCardProps = {
  variant?: "default" | "small";
  title: string;
  description?: string;
  image?: string;
  href: string;
};

function ProjectCard({ variant = "default", title, description, image, href }: ProjectCardProps) {
  const isDefault = variant === "default";
  const isSmall = variant === "small";

  const ratio = React.useMemo(() => {
    if (isDefault) {
      return 2 / 1;
    }

    return 1 / 1;
  }, [isDefault]);

  const linkClassName = cn(
    "relative isolate py-4 bg-card flex w-full h-full max-w-full w-72",
    isDefault && "flex-col",
    isSmall && "flex-row",
    "gap-(--card-spacing) rounded-xl ring-1 ring-foreground/10 [--card-spacing:--spacing(4)]",
  );

  return (
    <div className="relative group/card w-full h-auto max-w-xs">
      <div
        className="absolute inset-0 rounded-2xl bg-foreground opacity-0 transition-all box-content
          group-hover/card:p-2 group-hover/card:-inset-2 group-hover/card:opacity-25
          group-focus-within/card:p-2 group-focus-within/card:-inset-2 group-focus-within/card:opacity-25"
      />
      <a tabIndex={0} href={href} className={linkClassName}>
        <CardHeader
          className={cn("w-full justify-items-start flex h-full flex-col", { "pr-0": isSmall })}
        >
          <CardTitle className="h-fit shrink-0">{title}</CardTitle>
          <CardDescription className="line-clamp-2">{description}</CardDescription>
        </CardHeader>
        <CardContent className={cn("block shrink-0", { "py-0": isSmall, "pl-0": isSmall })}>
          <PreviewImage
            alt=""
            width={isSmall ? 64 : 256}
            height={isSmall ? 64 : 128}
            className={cn("max-w-full", isSmall ? "h-16" : "h-32", isSmall ? "w-16" : "w-64")}
            src={image}
            ratio={ratio}
          />
        </CardContent>
      </a>
    </div>
  );
}

export default ProjectCard;
