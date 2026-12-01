import { logger } from "./_logger";

class KeyboardListenerClass {
  private readonly listeners = new Map<string, Set<VoidFunction>>();

  public add(key: string, unsubscribe: VoidFunction): void {
    let set = this.listeners.get(key);

    if (!set) {
      set = new Set();
      this.listeners.set(key, set);
    }

    set.add(unsubscribe);

    logger.emit(`Listener "${key}" added`);
  }

  public remove(key: string, unsubscribe: VoidFunction): void {
    const set = this.listeners.get(key);

    if (!set) {
      return;
    }

    set.delete(unsubscribe);

    logger.emit(`Listener "${key}" deleted`);

    if (set.size === 0) {
      this.listeners.delete(key);
    }
  }

  public get(): Map<string, Set<VoidFunction>> {
    return this.listeners;
  }
}

export const KeyboardListener = new KeyboardListenerClass();
