import { createMiddleware } from "@packages/maintenance";

import { MAINTENANCE_PAGE } from "../model";
import { watchMaintenanceConfig } from "./watch-maintenance-config";

export default createMiddleware(MAINTENANCE_PAGE, watchMaintenanceConfig);
