class MaintenanceClass {
  #enabled: boolean = false;

  /**
   * Enables or disables maintenance mode for this process.
   */
  public set(enabled: boolean) {
    this.#enabled = enabled;
  }

  /**
   * Returns whether maintenance mode is enabled for this process.
   */
  public get() {
    return this.#enabled;
  }
}

export const Maintenance = new MaintenanceClass();
