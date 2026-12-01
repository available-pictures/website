import * as React from "react";

export type PolymorphicProps<T extends React.ElementType, C extends React.ElementType> = {
  as: C;
  to: T;
  children?: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "children" | "render"> &
  Omit<React.ComponentPropsWithoutRef<C>, "children">;

function Polymorphic<T extends React.ElementType, C extends React.ElementType>({
  as: Tag,
  to: Component,
  children,
  ...props
}: PolymorphicProps<T, C>) {
  return React.createElement(
    Component,
    {
      ...props,
      ...(typeof Component === "string" ? {} : { render: React.createElement(Tag) }),
    },
    children,
  );
}

export default Polymorphic;
