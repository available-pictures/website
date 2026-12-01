import type { ComponentProps } from "react";

import { AutoTooltipProvider } from "@available-pictures/ui/tooltip";

import { generateKey, render } from "../lib";

type TooltipProviderProps = ComponentProps<typeof AutoTooltipProvider>;

/**
 * App tooltip provider; derives tooltip labels and keyboard hints from its triggers.
 *
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/}
 */
export function TooltipProvider(props: TooltipProviderProps) {
  return <AutoTooltipProvider delay={250} generateKey={generateKey} render={render} {...props} />;
}
