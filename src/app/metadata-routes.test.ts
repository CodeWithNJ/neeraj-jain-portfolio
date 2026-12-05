import { describe, expect, it } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";

describe("robots.txt and sitemap", () => {
  it("disallows /dev/", () => {
    expect(robots().rules).toMatchObject({ disallow: "/dev/" });
  });

  it("lists no /dev/ route", () => {
    for (const { url } of sitemap()) {
      expect(new URL(url).pathname.startsWith("/dev")).toBe(false);
    }
  });
});
