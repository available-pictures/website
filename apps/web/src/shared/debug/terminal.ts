import {
  Config,
  CONFIG_MAIN_FILE,
  ConfigBus,
  ConfigChangedEvent,
  type ConfigMainModel,
} from "@/shared/config";
import { writeLog } from "@/shared/lib/logger.base";
import { logger } from "@/shared/lib/logger.output";

import { TerminalLoggerState } from "./terminal.state";

export const Terminal: Required<NonNullable<ConfigMainModel["terminal"]>> = {
  level: "debug",
  ...(await Config.main()).terminal,
};

ConfigBus.on(ConfigChangedEvent.type, (detail) => {
  if (!detail.content || detail.filePath !== CONFIG_MAIN_FILE) {
    return;
  }

  const content = detail.content as ConfigMainModel;

  Terminal.level = content.terminal?.level ?? "debug";
  TerminalLoggerState.level = Terminal.level;

  if (Terminal.level) {
    writeLog(
      logger._log,
      "warn",
      "[terminal]",
      undefined,
      `Terminal enabled with "${Terminal.level}" level.`,
    );
  }
});
