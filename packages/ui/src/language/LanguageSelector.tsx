import * as React from "react";

import { Spinner } from "@available-pictures/ui/spinner";
import { Selector, type SelectorProps } from "@packages/ui/selector";
import { Languages } from "lucide-react";

type LanguageOption<Value extends string> = {
  value: Value;
  nativeLabel: string;
  label: string;
};

type Props<Value extends string> = Omit<
  SelectorProps<Value>,
  "items" | "icon" | "currentLabel" | "shortcut"
> & {
  system: { value: Value; label: string };
  languages: LanguageOption<Value>[];
  loading?: boolean;
};

/**
 * Language picker with a system-language option and native language names.
 *
 * @see {@link https://designsystem.digital.gov/components/language-selector/}
 */
export function LanguageSelector<Value extends string>({
  system,
  languages,
  loading = false,
  value,
  size = "icon",
  ...props
}: Props<Value>) {
  const options = [...languages].sort((a, b) => {
    const aScript = new Intl.Locale(a.value).maximize().script;
    const bScript = new Intl.Locale(b.value).maximize().script;
    return aScript && bScript ? bScript.localeCompare(aScript) : 0;
  });
  const currentLabel =
    value === system.value
      ? system.label
      : languages.find((language) => language.value === value)?.label;

  return (
    <Selector
      {...props}
      size={size}
      value={value}
      shortcut="Alt+KeyL"
      icon={loading ? <Spinner /> : <Languages data-icon="inline-start" />}
      currentLabel={currentLabel}
      items={[
        { value: system.value, title: system.label },
        { type: "separator" },
        ...options.map(({ value, nativeLabel, label }) => ({
          value,
          title: nativeLabel,
          description: nativeLabel === label ? undefined : label,
        })),
      ]}
    />
  );
}
