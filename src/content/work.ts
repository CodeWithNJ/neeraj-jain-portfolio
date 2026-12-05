import { workSchema } from "./schema";

// No performance metrics in this file (docs/content.md, rule 2). Describe results qualitatively.
// Never name an employer's customers or their industry (rule 1).
export const work = workSchema.parse([
  {
    slug: "pharmacy-catalog-data-model",
    employer: "Repill",
    problemHeadline:
      "Designing the e-commerce schema and bulk-ingestion pipeline for a 20,000-product pharmacy catalog",
    summary:
      "I modelled the full ordering schema for a pharmacy-ordering platform and built the pipeline that loads its catalog in bulk.",
    role: "Software Engineer 2",
    stack: ["NestJS", "PostgreSQL", "TypeORM"],
    period: { start: "2024-03", end: "2025-06" },
    scope: {
      catalogSize: "20,000+ medicines and 800+ OTC products",
      duration: "16 months",
      whatIOwned: [
        "Entities, relationships and cardinality for the full ordering schema",
        "Bulk ingestion of 20,000+ medicines and 800+ OTC products",
        "Automated category and subcategory mapping during ingestion",
      ],
      teamContext: null,
    },
    body: null,
  },
  {
    slug: "pharmacy-catalog-search",
    employer: "Repill",
    problemHeadline:
      "Making pharmacy catalog search fast and tolerant of misspelled drug names",
    summary:
      "I added a Redis caching layer and pgvector similarity search so customers find the right medicine quickly, even when they misspell it.",
    role: "Software Engineer 2",
    stack: ["PostgreSQL", "pgvector", "Redis"],
    period: { start: "2024-03", end: "2025-06" },
    scope: {
      catalogSize: "20,000+ medicines and 800+ OTC products",
      duration: "16 months",
      whatIOwned: [
        "Redis caching layer in front of catalog search",
        "pgvector similarity search for misspelled drug names",
        "Cache invalidation when the catalog is re-ingested in bulk",
        "Recommendation engine based on order history",
      ],
      teamContext: null,
    },
    body: null,
  },
  {
    slug: "transcript-retrieval-service",
    employer: "MyOperator",
    problemHeadline:
      "Building a retrieval backend over call transcripts spread across MongoDB and S3",
    summary:
      "I built a session-based REST API in FastAPI that retrieves call transcripts from MongoDB and S3 and keeps multi-turn state, backed by a 35-test suite.",
    role: "Forward Deployed Engineer",
    stack: ["Python", "FastAPI", "ChromaDB", "React"],
    period: { start: "2025-07", end: null },
    scope: {
      duration: "Ongoing since Jul 2025",
      whatIOwned: [
        "Session-based REST API with multi-turn conversation state",
        "Data pipeline joining transcript records in MongoDB with files in S3",
        "A 35-test suite covering the API",
      ],
      teamContext: null,
    },
    body: null,
  },
]);
