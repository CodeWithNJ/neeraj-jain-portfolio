import { describe, expect, it } from "vitest";
import { isCurrent } from "./nav";

describe("isCurrent", () => {
  it.each([
    ["/about", "/about", true],
    ["/resume/print", "/resume", true],
    ["/resumes", "/resume", false],
    ["/", "/about", false],
    ["/", "/#selected-work", false],
    ["", "/about", false],
  ])("isCurrent(%j, %s) is %s", (path, href, expected) => {
    expect(isCurrent(path, href)).toBe(expected);
  });
});
