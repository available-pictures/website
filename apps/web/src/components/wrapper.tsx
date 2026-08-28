import * as React from "react"

interface WrapperProps {
  wrapper: React.ReactElement
  children: React.ReactNode
}

export function Wrapper({ wrapper, children }: WrapperProps) {
  return React.cloneElement(wrapper, {}, children)
}