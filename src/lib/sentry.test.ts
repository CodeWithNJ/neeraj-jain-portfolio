import { describe, expect, it } from "vitest";
import { getSentryOptions, resolveSentryEnvironment } from "./sentry";

// Fake value: keeps the repo's "no real DSN" grep check meaningful.
const DSN = "https://public@example.invalid/1";

describe("resolveSentryEnvironment", () => {
  it.each([
    [undefined, "development"],
    ["", "development"],
    ["development", "development"],
    ["preview", "preview"],
    ["staging", "preview"],
    ["production", "production"],
  ])("maps VERCEL_TARGET_ENV=%s to %s", (input, expected) => {
    expect(resolveSentryEnvironment(input)).toBe(expected);
  });
});

describe("getSentryOptions", () => {
  it("stays disabled after `vercel env pull` (target env development)", () => {
    const env = resolveSentryEnvironment("development");
    expect(getSentryOptions(DSN, env).enabled).toBe(false);
  });

  it("is disabled locally", () => {
    const options = getSentryOptions(DSN, "development");
    expect(options.enabled).toBe(false);
    expect(options.tracesSampleRate).toBe(0);
  });

  it("is disabled without a DSN, even in production", () => {
    expect(getSentryOptions(undefined, "production").enabled).toBe(false);
  });

  it("falls back to development for an unknown environment", () => {
    const options = getSentryOptions(DSN, "something-else");
    expect(options.environment).toBe("development");
    expect(options.enabled).toBe(false);
  });

  it("samples every trace on preview and 20% on production", () => {
    expect(getSentryOptions(DSN, "preview")).toMatchObject({
      enabled: true,
      environment: "preview",
      tracesSampleRate: 1,
    });
    expect(getSentryOptions(DSN, "production")).toMatchObject({
      enabled: true,
      environment: "production",
      tracesSampleRate: 0.2,
    });
  });

  it("does not collect user info, cookies or HTTP bodies", () => {
    const { dataCollection } = getSentryOptions(DSN, "production");
    expect(dataCollection.userInfo).toBe(false);
    expect(dataCollection.cookies).toBe(false);
    expect(dataCollection.httpBodies).toEqual([]);
    expect(dataCollection.databaseQueryData).toBe(false);
    expect(dataCollection.genAI).toEqual({ inputs: false, outputs: false });
  });

  it("does not set release, so the build plugin's injected value is used", () => {
    expect(getSentryOptions(DSN, "production")).not.toHaveProperty("release");
  });
});
