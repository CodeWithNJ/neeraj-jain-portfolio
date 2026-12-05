/**
 * When this deployment was built: the sitemap's lastModified. next.config.ts inlines BUILD_TIME
 * at build time, because new Date() during prerender fails under cacheComponents.
 */
export function parseBuildTime(raw: string | undefined): Date {
  const date = new Date(raw ?? "");
  if (!raw || Number.isNaN(date.getTime())) {
    throw new Error(
      `BUILD_TIME must be an ISO timestamp, got ${JSON.stringify(raw)}`,
    );
  }
  return date;
}
