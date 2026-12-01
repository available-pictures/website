import type * as React from "react";

import { Button } from "@available-pictures/ui/button";
import { useTranslation, withLocale, type PropsWithLocale } from "@packages/localization/frontend";

import { GitHub } from "@/shared/ui/icons";

import { OpenSource } from "../lib";

interface OpenSourceButtonProps
  extends
    PropsWithLocale<
      Pick<React.ComponentProps<typeof Button>, "disabled" | "loading" | "size" | "variant">
    >,
    React.AnchorHTMLAttributes<HTMLAnchorElement> {}

function OpenSourceButtonProto({
  lng,
  resources: _resources,
  disabled,
  loading,
  size = "icon",
  variant = "ghost",
  ...props
}: OpenSourceButtonProps) {
  const { t } = useTranslation("navigation", { lng });

  if (!OpenSource.has) {
    throw new Error("OpenSource object does not contains information.");
  }

  return (
    <Button
      aria-label={t(OpenSource.description)}
      variant={variant}
      disabled={disabled}
      size={size}
      loading={loading}
      render={<a href={OpenSource.url} {...props} />}
    >
      <GitHub />
    </Button>
  );
}

export const OpenSourceButton = withLocale(OpenSourceButtonProto);
