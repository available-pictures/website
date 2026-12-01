import * as React from "react";

import { cn } from "@available-pictures/ui/lib/utils";
import { Polymorphic, type PolymorphicProps } from "@packages/ui/polymorphic";

import "./reveal.css";

type RevealProps<T extends React.ElementType = "div", C extends React.ElementType = "div"> = Omit<
  PolymorphicProps<T, C>,
  "as" | "to"
> & {
  as?: C;
  to?: T;
  className?: string;
};

export function Reveal<T extends React.ElementType = "div", C extends React.ElementType = "div">({
  as = "div" as C,
  to = "div" as T,
  className,
  ...rest
}: RevealProps<T, C>) {
  const props = {
    "data-reveal": true,
    ...rest,
    as,
    to,
    className: cn("reveal", className),
  } as unknown as PolymorphicProps<T, C>;

  return <Polymorphic {...props} />;
}
