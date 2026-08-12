import { describe, it, expect } from "vitest";
import core from "../public/assets/js/core.js";

describe("theme: initial resolution", () => {
  it("honours a saved preference", () => {
    expect(core.resolveInitialTheme("dark", false)).toBe("dark");
    expect(core.resolveInitialTheme("light", true)).toBe("light");
  });
  it("falls back to the system preference when nothing is saved", () => {
    expect(core.resolveInitialTheme(null, true)).toBe("dark");
    expect(core.resolveInitialTheme(null, false)).toBe("light");
    expect(core.resolveInitialTheme(undefined, true)).toBe("dark");
  });
  it("ignores an invalid saved value and uses the system preference", () => {
    expect(core.resolveInitialTheme("purple", true)).toBe("dark");
    expect(core.resolveInitialTheme("purple", false)).toBe("light");
  });
});

describe("theme: toggle", () => {
  it("switches between light and dark", () => {
    expect(core.nextTheme("light")).toBe("dark");
    expect(core.nextTheme("dark")).toBe("light");
  });
});
