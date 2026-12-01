import { Maintenance } from "@packages/maintenance";

import { ERROR_PAGES } from "@/entities/route";

export function isValidErrorPage(pathname: string) {
  return !Maintenance.get() && ERROR_PAGES.includes(pathname);
}
