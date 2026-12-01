import {
  CONFIG_MAIN_FILE,
  ConfigBus,
  ConfigChangedEvent,
  type ConfigMainModel,
} from "@/shared/config";
import { writeLog } from "@/shared/lib/logger.base";
import { logger } from "@/shared/lib/logger.output";

export const Debug: Required<NonNullable<ConfigMainModel["debug"]>> = {
  enabled: import.meta.env.DEV,
};

ConfigBus.on(ConfigChangedEvent.type, (detail) => {
  if (!detail.content || detail.filePath !== CONFIG_MAIN_FILE) {
    return;
  }

  const content = detail.content as ConfigMainModel;

  Debug.enabled = content.debug?.enabled ?? false;

  if (Debug.enabled) {
    writeLog(logger._log, "warn", "[debug]", undefined, "Debug mode enabled.");
  }
});
