// content.config.ts
// tells astro where the write-up pages live and which front matter fields
// each one must have. if a write-up is missing a field, or a field has the
// wrong type, the build stops and names the file. that keeps every write-up
// consistent.

import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const projects = defineCollection({
  // every .md file in src/content/projects/ becomes one write-up page.
  // the file name becomes the url: macro-tracker.md -> /projects/macro-tracker/
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),

  // the required front matter fields
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
    status: z.enum(["completed", "in-progress"]),
    image: z.string(), // path under public/, e.g. "/images/macro-tracker.png", or "TODO"
    repo: z.string(), // full github url, or "TODO"
    // date stays a string for now so "TODO" passes. keep real dates in quotes,
    // e.g. "2026-12-01". to sort by date later, switch this to z.coerce.date()
    date: z.string(),
  }),
});

export const collections = { projects };
