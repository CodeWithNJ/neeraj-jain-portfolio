import { profile } from "@/content/profile";
import { Container } from "./Container";

const githubHandle = new URL(profile.github).pathname.replace(/^\/|\/$/g, "");

/** `year` is fixed at build time by the caller (see next.config.ts), never read on the client. */
export function SiteFooter({ year }: { year: number }) {
  return (
    <footer>
      <Container
        width="wide"
        className="flex flex-col gap-6 py-12 text-meta text-text-muted"
      >
        <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
          <li>
            {/* Visible, selectable address: screeners copy it. */}
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </li>
          <li>
            <a href={profile.github}>{githubHandle} on GitHub</a>
          </li>
          <li>
            <a href={profile.linkedin}>LinkedIn</a>
          </li>
        </ul>
        <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
          {profile.resumes.map(({ track, label, href }) => (
            <li key={track}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
        <p>
          © {year} {profile.name}
        </p>
      </Container>
    </footer>
  );
}
