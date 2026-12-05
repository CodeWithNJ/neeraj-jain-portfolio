import { profileSchema } from "./schema";

/*
 * Positioning alternates (drafts for Neeraj to choose from):
 * 1. "Backend engineer building production APIs, relational data models and fast, reliable services in NestJS, FastAPI and PostgreSQL."
 * 2. "Backend engineer with 5+ years in software, now designing APIs, PostgreSQL schemas and catalog search for production systems."
 * 3. "I build the backend: REST APIs, relational data models and performance-critical services in TypeScript and Python."
 */
export const profile = profileSchema.parse({
  name: "Neeraj Jain",
  positioning:
    "Backend engineer with 5+ years building production APIs, relational data models and performance-critical services in NestJS, FastAPI and PostgreSQL.",
  location: "Gurugram, Haryana, India",
  availability: "Open to full-time backend roles in India",
  email: "neerajj9@gmail.com",
  github: "https://github.com/CodeWithNJ",
  linkedin: "https://linkedin.com/in/neeraj-jain-054937119",
  bioShort:
    "I'm a backend engineer who designs APIs, relational data models and the services that keep them fast. At Repill I built the ordering schema, catalog ingestion and search for a pharmacy-ordering platform with 20,000+ medicines, in NestJS and PostgreSQL. Today at MyOperator I build backend services and data pipelines in Python and FastAPI.",
  // The work section lives on the home page; there is no /work index.
  nav: [
    { label: "Work", href: "/#selected-work" },
    { label: "About", href: "/about" },
    { label: "Resume", href: "/resume" },
  ],
  // Primary track first. The PDFs go in public/resume/ (check them by hand for a phone number).
  resumes: [
    {
      track: "backend",
      label: "Resume — Backend",
      href: "/resume/neeraj-jain-resume-backend.pdf",
    },
    {
      track: "ai",
      label: "Resume — AI / Forward Deployed",
      href: "/resume/neeraj-jain-resume-ai.pdf",
    },
  ],
});
