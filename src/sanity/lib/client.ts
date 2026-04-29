import { createClient } from "next-sanity";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export const client = createClient({
  projectId,
  dataset: /^[a-z0-9_-]+$/.test(dataset) ? dataset : "production",
  apiVersion: "2024-01-01",
  useCdn: false,
});

export const isSanityConfigured =
  !!projectId && projectId !== "your_project_id_here" && projectId !== "placeholder";
