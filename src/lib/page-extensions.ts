const BASE = ["tsx", "ts", "jsx", "js"];

/**
 * Page extensions for next.config.ts. `page.dev.tsx` files are routes only under
 * `next dev`; in a build they're just `page.dev` with a .tsx extension, so not a route.
 */
export function pageExtensionsFor(nodeEnv: string | undefined): string[] {
  return nodeEnv === "development" ? ["dev.tsx", ...BASE] : BASE;
}
