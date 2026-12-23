// content.config.ts
// tells astro where the write-up pages live and which front matter fields
// each one must have. if a write-up is missing a field, or a field has the
// wrong type, the build stops and names the file. that keeps every write-up
// consistent.

import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const projects = defineCollection({
  // every .md or .mdx file in src/content/projects/ becomes one write-up page.
  // the file name becomes the url: macro-tracker.md -> /projects/macro-tracker/
  // .mdx is for the reports that place a chart inline, inside the section it
  // belongs to; .md is still fine for a write-up with no components in it.
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),

  // the required front matter fields
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
    status: z.enum(["completed", "in-progress"]),
    // image and repo are optional: leave the field out entirely until there is
    // a real path or url. the pages only render them when they are present.
    image: z.string().optional(), // path under public/, e.g. "/images/macro-tracker.png"
    repo: z.string().optional(), // full github url
    // date stays a string for now so "TODO" passes. keep real dates in quotes,
    // e.g. "2026-12-01". to sort by date later, switch this to z.coerce.date()
    date: z.string(),
    // draft: true hides the write-up from /projects/ and stops astro building
    // its page at all. use it for write-ups that are still just a stub.
    draft: z.boolean().default(false),
    // order sets the position on /projects/ (lowest first). write-ups without
    // an order fall to the back and sort by title.
    order: z.number().default(99),
    // the answer first, above the body: the pyramid-method summary a reader
    // gets before any of the working. optional, so a write-up that has not been
    // rewritten into a report yet still builds.
    executiveSummary: z
      .object({
        // one sentence: the conclusion, not the topic
        bottomLine: z.string(),
        // the two to four findings the bottom line rests on
        findings: z.array(z.string()).min(1),
        // what the numbers cover, and what they do not
        scope: z.string().optional(),
      })
      .optional(),
  }),
});

export const collections = { projects };
