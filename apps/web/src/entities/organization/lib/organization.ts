import { Config } from "@/shared/config";

import { ORGANIZATION_CONFIG_FILE, type OrganizationModel } from "../model";

type OrganizationInfo = OrganizationModel & { has: boolean };

export const Organization = {
  get current(): Promise<OrganizationInfo> {
    return Config.read<OrganizationModel>(ORGANIZATION_CONFIG_FILE).then((organization) => ({
      name: organization?.name ?? "",
      url: organization?.url ?? "",
      has: Boolean(organization?.url && organization?.name),
    }));
  },
};
