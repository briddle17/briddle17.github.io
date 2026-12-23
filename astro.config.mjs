// astro.config.mjs
// the main settings file for astro. astro reads this every time you run
// "npm run dev" or "npm run build".

import { defineConfig } from "astro/config";
// mdx lets a write-up put a chart component inline, in the section it belongs
// to, instead of stacking every figure above the prose. plain .md keeps
// working: the loader pattern in src/content.config.ts takes both.
import mdx from "@astrojs/mdx";

export default defineConfig({
  integrations: [mdx()],

  // the live site address. astro uses it to build full urls (e.g. for a sitemap later)
  site: "https://briddle17.github.io",

  // no base setting: the repo is named briddle17.github.io, so the site lives at "/".
  // if you ever move it to a repo with another name, e.g. "portfolio-site",
  // add base: "/portfolio-site" or the links and stylesheet will break.
});
