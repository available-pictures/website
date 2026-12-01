import { Button } from "@available-pictures/ui/button";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@available-pictures/ui/collapsible";
import { useTranslation, withLocale, type PropsWithLocale } from "@packages/localization/frontend";
import { ChevronDownIcon, CircleX } from "lucide-react";

type ErrorStackProps = PropsWithLocale<Pick<Error, "stack">>;

function ErrorStackProto({ lng, stack }: ErrorStackProps) {
  const { t } = useTranslation("error", { lng });

  return (
    <Collapsible className="block rounded-md data-open:bg-muted">
      <CollapsibleTrigger
        render={
          <Button variant="ghost" className="w-full">
            <CircleX />
            <p className="truncate max-w-full">{t("error:details")}</p>
            <ChevronDownIcon className="ml-auto group-data-panel-open/button:rotate-180" />
          </Button>
        }
      />
      <CollapsibleContent className="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm overflow-auto w-full">
        <div>{stack}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default withLocale(ErrorStackProto);
