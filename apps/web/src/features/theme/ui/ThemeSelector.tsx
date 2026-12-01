import * as React from "react";

import { Cookies, withCookies, type PropsWithCookies } from "@packages/cookies/frontend";
import { useTranslation, withLocale, type PropsWithLocale } from "@packages/localization/frontend";
import { DEFAULT_THEMES, type ThemeValue } from "@packages/theme";
import { useSelectorTimeout } from "@packages/ui/selector";
import { ThemeSelector as ThemeSelectorUI } from "@packages/ui/theme";

import { COOKIE_NAMES } from "@/shared/lib/cookie.constants";

import { Theme } from "../lib";

import type { Button } from "@available-pictures/ui/button";

type ThemeSelectorProps = PropsWithCookies<
  PropsWithLocale<React.ComponentProps<typeof Button> & { defaultTheme: ThemeValue }>
>;

function ThemeSelectorProto({
  defaultTheme,
  resources: _resources,
  lng,
  size = "icon",
  cookies,
  ...props
}: ThemeSelectorProps) {
  const { t } = useTranslation("theme", { lng });
  const [theme, setTheme] = React.useState(defaultTheme);
  const timeout = useSelectorTimeout();

  const update = React.useCallback(
    (value: ThemeValue) => {
      if (typeof localStorage === "undefined" || value === Theme.value) {
        return;
      }

      window.setTimeout(() => {
        if (value === DEFAULT_THEMES.SYSTEM) {
          Cookies.remove(COOKIE_NAMES.THEME);
        } else {
          Cookies.set(COOKIE_NAMES.THEME, value, cookies);
        }
        Theme.set(value);
        setTheme(value);
      }, timeout);
    },
    [cookies, timeout],
  );

  return (
    <ThemeSelectorUI
      {...props}
      size={size}
      title={t("theme:toggle")}
      value={theme}
      labels={{
        system: t("theme:system"),
        light: t("theme:light"),
        dark: t("theme:dark"),
      }}
      onValueChange={update}
    />
  );
}

export const ThemeSelector = withCookies(withLocale(ThemeSelectorProto));
