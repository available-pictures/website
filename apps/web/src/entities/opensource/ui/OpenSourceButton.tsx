import type * as React from "react";

import { Button } from "@available-pictures/ui/button";
import { useTranslation, withLocale, type PropsWithLocale } from "@packages/localization/frontend";

import { GitHub } from "@/shared/ui/icons";

import type { OpenSourceInfo } from "../lib";

interface OpenSourceButtonProps
  extends
    PropsWithLocale<
      Pick<React.ComponentProps<typeof Button>, "disabled" | "loading" | "size" | "variant">
    >,
    Pick<OpenSourceInfo, "description" | "url">,
    React.AnchorHTMLAttributes<HTMLAnchorElement> {}

function OpenSourceButtonProto({
  lng,
  resources: _resources,
  description,
  disabled,
  loading,
  size = "icon",
  variant = "ghost",
  url,
  ...props
}: OpenSourceButtonProps) {
  const { t } = useTranslation("navigation", { lng });

  return (
    <Button
      aria-label={t(description)}
      variant={variant}
      disabled={disabled}
      size={size}
      loading={loading}
      render={<a href={url} {...props} />}
    >
      <GitHub />
    </Button>
  );
}

export const OpenSourceButton = withLocale(OpenSourceButtonProto);
