import { createBackendLogger } from "@/shared/lib/logger.backend";

import { LANGUAGES } from "./localization.constants";

import type { Resources } from "./resources";
import type i18next from "@packages/localization/shared";

const UNUSED_CHECK_LOGGER = createBackendLogger("i18n", "unused");

export function withUnusedCheck<T extends Resources>(
  i18n: typeof i18next,
  base: T,
): [typeof i18next, T] {
  const languages = Object.keys(base).filter((language) => !LANGUAGES.includes(language));

  if (languages.length) {
    UNUSED_CHECK_LOGGER.warn(`[i18n/unused] Unused in app translations: ${languages.join(", ")}`);
  }

  return [i18n, base];
}
