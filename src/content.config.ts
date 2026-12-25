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
    // repo is optional: leave the field out entirely until there is a real
    // url. the pages only render it when it is present.
    repo: z.string().optional(), // full github url
    // a real date parses into a Date, so it can be formatted or sorted on.
    // optional, so a draft template with no date yet still builds: leave the
    // field out rather than writing a placeholder in it.
    date: z.coerce.date().optional(),
    // draft: true hides the write-up from /projects/ and stops astro building
    // its page at all. use it for write-ups that are still just a stub.
    draft: z.boolean().default(false),
    // order sets the position on /projects/ (lowest first). write-ups without
    // an order fall to the back and sort by title.
    order: z.number().default(99),
    // featured: true puts the write-up in "Selected projects" on home, in
    // order. homeSummary is the one-paragraph pitch home shows there, which is
    // shorter and more direct than the write-up's own description.
    featured: z.boolean().default(false),
    homeSummary: z.string().optional(),
    // the claim-and-proof block on /projects/: the heading states the finding
    // rather than the project name (design guide, 2.4), the body is one
    // paragraph per entry, and walkthrough links to the app tour if there is
    // one. optional, so a write-up with no claim written yet falls back to its
    // title and description.
    claim: z
      .object({
        heading: z.string(),
        body: z.array(z.string()),
        walkthrough: z.string().optional(),
        walkthroughLabel: z.string().optional(),
      })
      .optional(),
    // which chart backs the claim on /projects/. only a finished project has
    // one, and without it the section runs full width instead of two columns.
    chart: z.enum(["interval", "counts", "cfpb"]).optional(),
    // the buckets the filter bar on /projects/ is built from. keep to the four
    // role-aligned ones already in use: "SQL & BI", "Payments & Risk",
    // "Forecasting & ML", "LLM & Automation".
    categories: z.array(z.string()).default([]),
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
