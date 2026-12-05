import { describe, expect, it } from "vitest";
import { pageExtensionsFor } from "./page-extensions";

describe("pageExtensionsFor", () => {
  it("adds dev.tsx only for next dev", () => {
    expect(pageExtensionsFor("development")).toContain("dev.tsx");
  });

  it.each(["production", "test", undefined])(
    "keeps dev pages out when NODE_ENV is %s",
    (env) => {
      expect(pageExtensionsFor(env)).not.toContain("dev.tsx");
      expect(pageExtensionsFor(env)).toEqual(["tsx", "ts", "jsx", "js"]);
    },
  );
});
