import { Button } from "@available-pictures/ui/button";
import {
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@available-pictures/ui/navigation-menu";

import { Polymorphic } from "../polymorphic";

interface AnchorsProps {
  anchors: Array<{ path: string; title: string; description?: string }>;
}

function Anchors({ anchors }: AnchorsProps) {
  return anchors.length ? (
    <NavigationMenuList className="hidden sm:inline-flex bg-background/50 backdrop-blur rounded-lg">
      <NavigationMenuItem>
        {anchors.map((item) => (
          <NavigationMenuLink
            key={item.path}
            render={
              <Polymorphic
                aria-label={item.description}
                as="a"
                to={Button}
                nativeButton={false}
                variant="ghost"
                href={item.path}
              >
                {item.title}
              </Polymorphic>
            }
          />
        ))}
      </NavigationMenuItem>
    </NavigationMenuList>
  ) : null;
}

export default Anchors;
