import * as React from "react";

import { DEFAULT_THEMES, SYSTEM_THEMES, THEMES, type ThemeValue } from "@packages/theme";
import { Selector, type SelectorProps } from "@packages/ui/selector";
import { Moon, Sun, SunMoon } from "lucide-react";

import { AnimatedThemeIcon } from "./AnimatedThemeIcon";

const THEME_ICONS = {
  [DEFAULT_THEMES.LIGHT]: Sun,
  [DEFAULT_THEMES.DARK]: Moon,
  [DEFAULT_THEMES.SYSTEM]: SunMoon,
};

const ANIMATED_THEME_ICONS = Object.entries(THEME_ICONS).map(([value, icon]) => ({ value, icon }));

type Props = Omit<SelectorProps<ThemeValue>, "items" | "icon" | "currentLabel" | "shortcut"> & {
  labels: Record<ThemeValue, string>;
};

/**
 * Picker for the light, dark, and system theme preferences.
 */
export function ThemeSelector({ labels, value, size = "icon", ...props }: Props) {
  const renderItem = (theme: ThemeValue) => {
    const Icon = THEME_ICONS[theme];
    return {
      value: theme,
      title: (
        <p className="flex gap-2 items-center">
          <Icon data-icon="inline-start" size={20} />
          {labels[theme]}
        </p>
      ),
    };
  };

  return (
    <Selector
      {...props}
      size={size}
      value={value}
      shortcut="Alt+KeyT"
      icon={<AnimatedThemeIcon size={size} theme={value} icons={ANIMATED_THEME_ICONS} />}
      currentLabel={labels[value]}
      items={[...SYSTEM_THEMES.map(renderItem), { type: "separator" }, ...THEMES.map(renderItem)]}
    />
  );
}
