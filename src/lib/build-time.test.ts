import { describe, expect, it } from "vitest";
import { parseBuildTime } from "./build-time";

describe("parseBuildTime", () => {
  it("parses an ISO timestamp", () => {
    expect(parseBuildTime("2026-12-05T10:00:00.000Z")).toEqual(
      new Date("2026-12-05T10:00:00.000Z"),
    );
  });

  it.each([undefined, "", "yesterday", "2026-13-45T00:00:00Z"])(
    "throws on %j rather than publishing a bad date",
    (raw) => {
      expect(() => parseBuildTime(raw)).toThrow(/BUILD_TIME/);
    },
  );
});
