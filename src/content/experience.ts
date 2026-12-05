import type { ResumeTrack } from "./schema";
import { experienceSchema } from "./schema";

/** Track the site shows by default. "both" bullets appear on either track. */
export const defaultResumeTrack: ResumeTrack = "backend";

// The only content module where performance metrics are allowed: it feeds /resume.
export const experience = experienceSchema.parse({
  roles: [
    {
      company: "MyOperator",
      location: "Noida",
      titles: [
        {
          title: "Forward Deployed Engineer",
          period: { start: "2025-07", end: null },
        },
      ],
      bullets: [
        {
          text: "Built a session-based REST API in Python and FastAPI that retrieves call transcripts spread across MongoDB and S3 and keeps multi-turn state, backed by a 35-test suite.",
          track: "both",
        },
        {
          text: "Added vector search over transcripts with ChromaDB embeddings to power retrieval-augmented answers.",
          track: "ai",
        },
        {
          text: "Automated CRM updates with n8n workflows, cutting manual CRM updates by ~90%.",
          track: "both",
        },
      ],
    },
    {
      company: "Repill",
      location: "Noida",
      titles: [
        {
          title: "Software Engineer 2",
          period: { start: "2024-03", end: "2025-06" },
        },
      ],
      bullets: [
        {
          text: "Designed the e-commerce data model for a pharmacy-ordering platform in NestJS, PostgreSQL and TypeORM: entities, relationships and cardinality for the full ordering schema.",
          track: "backend",
        },
        {
          text: "Built a bulk-ingestion pipeline that loads 20,000+ medicines and 800+ OTC products with automated category and subcategory mapping.",
          track: "backend",
        },
        {
          text: "Added a Redis caching layer to catalog search, cutting latency by ~75% (from 2s to under 500ms).",
          track: "backend",
        },
        {
          text: "Implemented pgvector similarity search so catalog search tolerates misspelled drug names.",
          track: "both",
        },
        {
          text: "Kept cached search results correct by invalidating the cache whenever the catalog is re-ingested in bulk.",
          track: "backend",
        },
        {
          text: "Built a recommendation engine that suggests products from each customer's order history.",
          track: "both",
        },
      ],
    },
    {
      company: "Tata Consultancy Services",
      location: "Gurugram",
      titles: [
        {
          title: "System Engineer",
          period: { start: "2023-04", end: "2024-01" },
        },
        {
          title: "Assistant System Engineer",
          period: { start: "2021-04", end: "2023-04" },
        },
      ],
      bullets: [],
    },
    {
      company: "Birlasoft",
      location: "Noida",
      titles: [
        {
          title: "SAP ABAP Developer Trainee",
          period: { start: "2019-10", end: "2020-07" },
        },
      ],
      bullets: [],
    },
  ],
  education: [
    {
      qualification: "B.Tech, Computer Science & Engineering",
      institution: "SRM Institute of Science and Technology",
      startYear: 2015,
      endYear: 2019,
    },
    {
      qualification: "Full Stack Web Development (MERN)",
      institution: "Coding Ninjas",
      startYear: 2022,
      endYear: 2023,
    },
  ],
});
