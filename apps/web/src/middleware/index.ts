import { sequence } from "astro:middleware";

import { request } from "@/entities/request";
import { localization, theme } from "@/features/cookie";
import { maintenance } from "@/features/maintenance";

export const onRequest = sequence(request, localization, theme, maintenance);
