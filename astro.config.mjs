// astro.config.mjs
// the main settings file for astro. astro reads this every time you run
// "npm run dev" or "npm run build".

import { defineConfig } from "astro/config";

export default defineConfig({
  // the live site address. astro uses it to build full urls (e.g. for a sitemap later)
  site: "https://briddle17.github.io",

  // no base setting: the repo is named briddle17.github.io, so the site lives at "/".
  // if you ever move it to a repo with another name, e.g. "portfolio-site",
  // add base: "/portfolio-site" or the links and stylesheet will break.
});
