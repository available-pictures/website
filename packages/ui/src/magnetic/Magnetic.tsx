import * as React from "react";

import { useIsMobile } from "@available-pictures/ui/hooks/use-mobile";
import { Magnetic as MagneticPrimitive } from "@available-pictures/ui/magnetic";
import { usePrefersReducedMotion } from "rooks";

type MagneticProps = React.PropsWithChildren<React.ComponentProps<typeof MagneticPrimitive>>;

/**
 * Adds a pointer-following magnetic effect, disabled on mobile and for reduced-motion users.
 *
 * @see {@link https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html}
 */
export function Magnetic({ children, ...props }: MagneticProps) {
  const isMobile = useIsMobile();
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion || isMobile) {
    return (
      <MagneticPrimitive {...props} friction={0} tension={0} offset={0}>
        {children}
      </MagneticPrimitive>
    );
  }

  return (
    <MagneticPrimitive friction={10} tension={64} offset={10} {...props}>
      {children}
    </MagneticPrimitive>
  );
}
