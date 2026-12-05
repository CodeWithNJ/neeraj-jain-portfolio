// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { work } from "@/content/work";
import { SITE_URL } from "@/lib/site";
import { config, proxy } from "./proxy";

const request = (path: string) =>
  new NextRequest(new URL(path, SITE_URL));

describe("proxy: real 404s for unknown case studies", () => {
  it.each(work)("lets /work/$slug through", ({ slug }) => {
    const res = proxy(request(`/work/${slug}`));
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });

  it("rewrites an unknown slug to the not-found page with status 404", () => {
    const res = proxy(request("/work/no-such-case-study"));
    expect(res.status).toBe(404);
    expect(res.headers.get("x-middleware-rewrite")).toBe(
      `${SITE_URL}/_not-found`,
    );
  });

  it("only runs on /work/:slug, never on Sentry's /monitoring tunnel", () => {
    expect(config.matcher).toBe("/work/:slug");
  });
});
