import { Config } from "@/shared/config";

import { ORGANIZATION_CONFIG_FILE, type OrganizationModel } from "../model";

type OrganizationInfo = OrganizationModel & { has: boolean };

const organization = await Config.read<OrganizationModel>(ORGANIZATION_CONFIG_FILE);

const has = Boolean(organization?.url && organization?.name);

export const Organization = {
  ...organization,
  has,
} as OrganizationInfo;
