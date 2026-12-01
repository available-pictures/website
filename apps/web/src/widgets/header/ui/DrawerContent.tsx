import * as React from "react";

import { useTranslation, withLocale, type PropsWithLocale } from "@packages/localization/frontend";
import { navigate } from "astro:transitions/client";
import { ExternalLink } from "lucide-react";

import { pressEscape } from "@/shared/lib/press-escape";
import { UI } from "@/shared/lib/ui.constants";
import { RadioGroupWithFields } from "@/shared/ui/group-with-fields";

import type { Route, Routes } from "@/entities/route";

type DrawerContentProps = PropsWithLocale<
  Omit<
    React.ComponentProps<typeof RadioGroupWithFields>,
    "defaultValue" | "className" | "onValueChange" | "items"
  > & {
    defaultValue?: string;
    routes: Routes;
  }
>;

const isExternalLink = (url: string) => !url.startsWith("/");

function DrawerContentProto({
  defaultValue,
  routes,
  lng,
  resources: _resources,
  ...props
}: DrawerContentProps) {
  const { t } = useTranslation("header", { lng });
  const [path] = React.useState(
    typeof window !== "undefined" ? window.location.pathname : defaultValue,
  );

  const handleClick = React.useCallback<React.MouseEventHandler<HTMLAnchorElement>>((event) => {
    pressEscape();

    if (!(event.target instanceof HTMLAnchorElement)) {
      return;
    }

    const target = event.target;

    event.preventDefault();

    if (target.href !== location.href) {
      setTimeout(() => navigate(target.href), UI.DRAWER.STATE.TIMEOUT);
    }
  }, []);

  const handleValueChange = React.useCallback((path: string) => {
    window.location.href = path;
  }, []);

  const renderItem = React.useCallback(
    (item: Route) => ({
      id: item.path,
      type: "default" as const,
      title: (
        <>
          {t(item.title)}
          {isExternalLink(item.path) ? <ExternalLink size={16} /> : null}
        </>
      ),
      ...(item.description ? { description: t(item.description) } : null),
    }),
    [t],
  );

  const items = React.useMemo(() => {
    const _items: React.ComponentProps<typeof RadioGroupWithFields>["items"] = [];

    for (const [category, items] of Object.entries(routes)) {
      _items.push(
        { id: category, title: t(category), type: "separator" },
        ...items.map(renderItem),
      );
    }

    return _items;
  }, [t, routes, renderItem]);

  return (
    <RadioGroupWithFields
      {...props}
      items={items}
      defaultValue={path}
      onValueChange={handleValueChange}
      renderLinkItem={(item) => (
        <a className="absolute inset-0 rounded-lg" href={item.id} onClickCapture={handleClick} />
      )}
      className="gap-4 overflow-clip"
    />
  );
}

export const DrawerContent = withLocale(DrawerContentProto);
