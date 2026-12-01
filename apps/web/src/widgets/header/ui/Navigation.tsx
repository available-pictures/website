import { NavigationMenu } from "@available-pictures/ui/navigation-menu";

import { Anchors } from "./Anchors";
import { Drawer } from "./Drawer";
import { DrawerContent } from "./DrawerContent";

interface NavigationProps {
  drawer: React.ComponentProps<typeof Drawer> & React.ComponentProps<typeof DrawerContent>;
  anchors: React.ComponentProps<typeof Anchors>;
}

export function Navigation({ drawer, anchors }: NavigationProps) {
  return (
    <NavigationMenu className="flex items-center gap-2 pointer-events-auto">
      <Drawer resources={drawer.resources} lng={drawer.lng}>
        <DrawerContent
          disableKeyboard
          routes={drawer.routes}
          resources={drawer.resources}
          lng={drawer.lng}
        />
      </Drawer>
      <Anchors anchors={anchors.anchors} resources={anchors.resources} lng={anchors.lng} />
    </NavigationMenu>
  );
}
