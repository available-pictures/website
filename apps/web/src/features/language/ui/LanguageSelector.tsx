import * as React from "react";

import { Cookies, withCookies, type PropsWithCookies } from "@packages/cookies/frontend";
import { withLocale, useTranslation, type PropsWithLocale } from "@packages/localization/frontend";
import { LanguageSelector as LanguageSelectorUI } from "@packages/ui/language";
import { useSelectorTimeout } from "@packages/ui/selector";

import { COOKIE_NAMES } from "@/shared/lib/cookie.constants";

import type { Language, SystemLanguage } from "@/shared/localization";
import type { Button } from "@available-pictures/ui/button";

type LanguageSelectorProps = PropsWithCookies<
  PropsWithLocale<
    React.ComponentProps<typeof Button> & {
      language: SystemLanguage | Language;
      languages: string[];
      systemLanguage: SystemLanguage;
      stylesheets: string[];
    }
  >
>;

/**
 * {@link https://designsystem.digital.gov/components/language-selector/}
 */
export function LanguageSelectorProto({
  language,
  languages,
  lng,
  resources: _resources,
  size,
  stylesheets,
  systemLanguage,
  cookies,
  ...props
}: LanguageSelectorProps) {
  const { t } = useTranslation("locale", { lng });
  const [loading, setLoading] = React.useState(false);
  const [hasBeenOpened, setHasBeenOpened] = React.useState(false);
  const timeout = useSelectorTimeout();

  const update = React.useCallback(
    (value: string) => {
      if (typeof localStorage === "undefined" || value === language) {
        return;
      }

      setLoading(true);
      window.setTimeout(() => {
        if (value === systemLanguage) {
          Cookies.remove(COOKIE_NAMES.LOCALIZATION.USER_LANGUAGE);
        } else {
          Cookies.set(COOKIE_NAMES.LOCALIZATION.USER_LANGUAGE, value, cookies);
        }
        navigation.reload();
      }, timeout);
    },
    [cookies, language, systemLanguage, timeout],
  );

  const handleOpenChange = React.useCallback(
    (open: boolean) => {
      if (!open || hasBeenOpened) {
        return;
      }

      setHasBeenOpened(true);
      stylesheets.forEach((stylesheet) => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = stylesheet;
        document.head.appendChild(link);
      });
    },
    [hasBeenOpened, stylesheets],
  );

  return (
    <LanguageSelectorUI
      {...props}
      size={size}
      title={t("locale:toggle")}
      value={language}
      system={{ value: systemLanguage, label: t("locale:system") }}
      languages={languages.map((value) => ({
        value,
        nativeLabel: t(`locale:${value}`, { lng: value }),
        label: t(`locale:${value}`),
      }))}
      loading={loading}
      onValueChange={update}
      onOpenChange={handleOpenChange}
    />
  );
}

export const LanguageSelector = withCookies(withLocale(LanguageSelectorProto));
