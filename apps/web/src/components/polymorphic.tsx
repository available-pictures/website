import * as React from "react"

type PolymorphicProps<
  T extends React.ElementType,
  C extends React.ElementType,
> = {
  to: T
  as: C
  children?: React.ReactNode
} & Omit<
  React.ComponentPropsWithoutRef<T>,
  "children" | "render"
> & Omit<
  React.ComponentPropsWithoutRef<C>,
  "children"
>

export function Polymorphic<
  T extends React.ElementType,
  C extends React.ElementType,
>({
  to: Component,
  as,
  children,
  ...props
}: PolymorphicProps<T, C>) {
  return React.createElement(
    Component,
    {
      ...props,
      render: React.createElement(as),
    },
    children,
  )
}