/**
 * Builds deterministic event names with a shared namespace and separator.
 *
 * @example
 * new Events("config").generate("changed"); // "config:changed"
 */
export class Events {
  #name: string;

  #separator: string = ":";

  constructor(name: string, { separator }: { separator?: string } = {}) {
    this.#name = name;

    if (separator) {
      this.#separator = separator;
    }
  }

  public generate(...names: string[]): string {
    return [this.#name, ...names].filter(Boolean).join(this.#separator);
  }
}
