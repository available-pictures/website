import pkg from "../package.json" with { type: "json" };
import { Development } from "./frontend";

export const logger = Development.createLogger(pkg);

logger.emit("Logger attached to client");
