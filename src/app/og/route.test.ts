// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { allSeoEntries, ogImagePath } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { GET } from "./route";

const get = (path: string) => GET(new NextRequest(new URL(path, SITE_URL)));

describe("GET /og", () => {
  it.each(allSeoEntries())(
    "renders a 1200×630 PNG for $path",
    async ({ og }) => {
      const res = await get(ogImagePath(og));
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("image/png");
      const png = Buffer.from(await res.arrayBuffer());
      // IHDR width and height, big-endian, at bytes 16 and 20.
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    },
    20_000,
  );

  it.each([
    ["no title", "/og"],
    ["text that is not a page title", "/og?title=Cut+latency+by+75%25"],
    [
      "a real title with a foreign eyebrow",
      ogImagePath({ title: "Neeraj Jain", eyebrow: "2s to 500ms" }),
    ],
    [
      "a real eyebrow with a foreign title",
      ogImagePath({ title: "Anything", eyebrow: "Case study" }),
    ],
    ["an eyebrow with no title", "/og?eyebrow=Case+study"],
  ])("rejects %s with 400", async (_name, path) => {
    const res = await get(path);
    expect(res.status).toBe(400);
  });
});
