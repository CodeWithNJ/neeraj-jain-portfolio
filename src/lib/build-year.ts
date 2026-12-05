/**
 * The footer's copyright year. next.config.ts inlines BUILD_YEAR at build time; fail the build
 * rather than print "© NaN" if that ever stops happening.
 */
export function parseBuildYear(raw: string | undefined): number {
  if (!raw || !/^\d{4}$/.test(raw)) {
    throw new Error(
      `BUILD_YEAR must be a four-digit year, got ${JSON.stringify(raw)}`,
    );
  }
  return Number(raw);
}
