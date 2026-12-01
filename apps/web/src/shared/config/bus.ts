import { Events } from "@packages/events";
import EventEmitter from "node:events";

const events = new Events("config");

const CONFIG_CHANGED_EVENT = events.generate("changed");

interface ConfigChangedDetail<T> {
  content: T;
  filePath: string;
}

type ConfigBusMap = {
  [CONFIG_CHANGED_EVENT]: [detail: ConfigChangedDetail<any>];
};

export class ConfigChangedEvent extends CustomEvent<ConfigChangedDetail<any>> {
  static readonly type = CONFIG_CHANGED_EVENT;

  constructor(content: any, filePath: string) {
    super(ConfigChangedEvent.type, {
      detail: { content, filePath },
    });
  }
}

export const ConfigBus = new EventEmitter<ConfigBusMap>();
