import { capabilitiesSchema } from "./schema";

// Order is deliberate: backend first, AI last as supporting range. Do not rearrange.
export const capabilities = capabilitiesSchema.parse([
  {
    id: "backend",
    label: "Backend & Frameworks",
    emphasis: "primary",
    items: [
      "NestJS",
      "Express",
      "FastAPI",
      "REST APIs",
      "WebSockets",
      "Microservices",
      "Background jobs",
    ],
  },
  {
    id: "databases",
    label: "Databases",
    emphasis: "primary",
    items: [
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Redis",
      "TypeORM",
      "pgvector",
      "Schema design",
      "Query optimization",
      "Caching",
    ],
  },
  {
    id: "languages",
    label: "Languages",
    emphasis: "primary",
    items: ["TypeScript", "JavaScript", "Python"],
  },
  {
    id: "tools-practices",
    label: "Tools & Practices",
    emphasis: "primary",
    items: [
      "Git",
      "Docker",
      "AWS S3",
      "n8n",
      "JWT authentication",
      "Unit & integration testing",
      "System design",
    ],
  },
  {
    id: "ai-llm",
    label: "Additional range — AI & LLM",
    emphasis: "supporting",
    items: [
      "RAG",
      "LangChain",
      "OpenAI API",
      "Function calling",
      "Embeddings",
      "Vector search (ChromaDB, pgvector)",
      "Prompt engineering",
    ],
  },
]);
