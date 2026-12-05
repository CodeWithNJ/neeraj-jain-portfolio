import createMDX from "@next/mdx";
import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import { pageExtensionsFor } from "./src/lib/page-extensions";
import { resolveSentryEnvironment } from "./src/lib/sentry";

// *.dev.tsx pages (e.g. /dev/tokens) exist only under `next dev`; see src/lib/page-extensions.ts.
const nextConfig: NextConfig = {
  pageExtensions: pageExtensionsFor(process.env.NODE_ENV),
  env: {
    // Inlined at build time so client, server and edge agree (docs/observability.md).
    NEXT_PUBLIC_SENTRY_ENVIRONMENT: resolveSentryEnvironment(
      process.env.VERCEL_TARGET_ENV ?? process.env.VERCEL_ENV,
    ),
    // Footer copyright year, fixed at build time. new Date() in render would fail under cacheComponents.
    BUILD_YEAR: String(new Date().getFullYear()),
    // Sitemap lastModified (src/lib/build-time.ts), fixed at build time for the same reason.
    BUILD_TIME: new Date().toISOString(),
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Case-study bodies (src/content/work/*.mdx) are imported, not routed, so pageExtensions stays as is.
// No remark/rehype plugins: under Turbopack they must be given by name as strings (serializable options only).
const withMDX = createMDX();

export default withSentryConfig(withMDX(nextConfig), {
  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/sourcemaps/uploading/bundler-plugin-options/

  // Set in Vercel env vars (see .env.example); never hardcoded here.
  org: process.env.SENTRY_ORG,

  project: process.env.SENTRY_PROJECT,

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  webpack: {
    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  },
});
