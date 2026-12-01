import { describe, expect, it } from "vitest";

import { Events } from "./events.class";

describe("Events", () => {
  describe("generate", () => {
    it("joins the namespace and the name with a colon by default", () => {
      const events = new Events("theme");

      expect(events.generate("changed")).toBe("theme:changed");
    });

    it("returns just the namespace when no name is given", () => {
      const events = new Events("theme");

      expect(events.generate()).toBe("theme");
    });

    it("joins several names in order", () => {
      const events = new Events("theme");

      expect(events.generate("changed", "reset")).toBe("theme:changed:reset");
    });

    it("uses a custom separator", () => {
      const events = new Events("theme", { separator: "/" });

      expect(events.generate("changed", "reset")).toBe("theme/changed/reset");
    });

    it("falls back to the colon when the separator is empty", () => {
      const events = new Events("theme", { separator: "" });

      expect(events.generate("changed")).toBe("theme:changed");
    });

    it("drops empty segments, so a missing name never leaves a dangling separator", () => {
      const events = new Events("theme");

      expect(events.generate("")).toBe("theme");
      expect(events.generate("", "changed", "")).toBe("theme:changed");
    });

    it("keeps instances independent", () => {
      const theme = new Events("theme");
      const cookie = new Events("cookie");

      expect(theme.generate("changed")).toBe("theme:changed");
      expect(cookie.generate("changed")).toBe("cookie:changed");
    });
  });
});
