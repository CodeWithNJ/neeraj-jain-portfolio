/** A nav item is current on its own path or below it. Fragment links (e.g. "/#selected-work") never are. */
export function isCurrent(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
