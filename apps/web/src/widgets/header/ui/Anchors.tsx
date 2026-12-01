import { useTranslation, type PropsWithLocale, withLocale } from "@packages/localization/frontend";
import Header from "@packages/ui/header";

import type { Route } from "@/entities/route";

type AnchorsProps = PropsWithLocale<{
  anchors?: Route[];
}>;

function AnchorsProto({ resources: _resources, lng, anchors }: AnchorsProps) {
  const { t } = useTranslation("header", { lng });

  if (!anchors) {
    return null;
  }

  return (
    <Header.Anchors
      anchors={anchors?.map((item) => ({
        path: item.path,
        title: t(item.title),
        description: item.description ? t(item.description) : undefined,
      }))}
    />
  );
}

export const Anchors = withLocale(AnchorsProto);
