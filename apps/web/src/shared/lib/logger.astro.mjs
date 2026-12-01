import "@/shared/debug";
import { logger } from "@/shared/lib/logger.output";

export default function () {
  return {
    write: logger.write,
  };
}
