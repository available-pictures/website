import { matchesLevel } from "astro/logger";
import pc from "picocolors";

import { TerminalLoggerState } from "@/shared/debug/terminal.state";

import type { AstroLoggerMessage } from "astro";

type Chunk = Partial<AstroLoggerMessage> & Required<Pick<AstroLoggerMessage, "level">>;

function getTime() {
  return new Date().toLocaleTimeString("en-US", { hour12: false });
}

export const logger = {
  write(chunk: Chunk, ...args: unknown[]) {
    if (!matchesLevel(chunk.level, TerminalLoggerState.level)) {
      return;
    }

    logger._log(chunk, ...args);
  },

  _log({ level, message }: Chunk, ...args: unknown[]) {
    if (level === "silent") {
      return;
    }

    const time = pc.dim(getTime());
    console[level](time, message, ...args);
  },
};
