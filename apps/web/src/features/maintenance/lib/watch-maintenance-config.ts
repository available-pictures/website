import { Maintenance } from "@packages/maintenance";

import { Config } from "@/shared/config";

import { MAINTENANCE_CONFIG_FILE, type MaintenanceModel } from "../model";

export async function watchMaintenanceConfig() {
  try {
    const maintenance = await Config.read<MaintenanceModel>(MAINTENANCE_CONFIG_FILE);

    if (!maintenance) {
      return;
    }

    const enabled = Maintenance.get();

    if (enabled !== maintenance.enabled) {
      Maintenance.set(maintenance.enabled);
    }
  } catch {
    return;
  }
}
