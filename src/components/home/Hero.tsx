import { Container } from "@/components/layout/Container";
import { profile } from "@/content/profile";

/**
 * The home page's opening block, and the page's only h1 (the shell renders none).
 * Every string comes from src/content/profile.ts. Selected work, capabilities and the
 * about teaser are separate sections in later tickets, so this adds no anchors for them.
 *
 * No <section> wrapper: without an accessible name it would be a generic element, so the
 * Container's own element is the block. A later section with a heading can label its own.
 */
export function Hero() {
  return (
    <Container className="py-20">
      <h1 className="font-serif text-display font-semibold">{profile.name}</h1>
      {/* text-lead is emitted after prose-measure, so the lead keeps the measure at lead size. */}
      <p className="mt-6 prose-measure text-lead">{profile.positioning}</p>
      {/* Status line: what Neeraj is looking for, and from where. */}
      <ul className="mt-8 flex flex-col gap-1 text-meta text-text-muted sm:flex-row sm:gap-x-6">
        <li>{profile.availability}</li>
        <li>{profile.location}</li>
      </ul>
      <ul className="mt-8 flex flex-col gap-2 text-meta sm:flex-row sm:gap-x-6">
        <li>
          {/* Visible, selectable address: screeners copy it, as in SiteFooter. */}
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </li>
        <li>
          <a href={profile.github}>GitHub</a>
        </li>
        <li>
          <a href={profile.linkedin}>LinkedIn</a>
        </li>
      </ul>
    </Container>
  );
}
