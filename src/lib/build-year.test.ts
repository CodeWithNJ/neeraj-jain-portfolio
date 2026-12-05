import { describe, expect, it } from "vitest";
import { parseBuildYear } from "./build-year";

describe("parseBuildYear", () => {
  it("parses a four-digit year", () => {
    expect(parseBuildYear("2026")).toBe(2026);
  });

  it.each([undefined, "", "NaN", "26", "2026.5"])(
    "throws on %j rather than printing a bad year",
    (raw) => {
      expect(() => parseBuildYear(raw)).toThrow(/BUILD_YEAR/);
    },
  );
});
