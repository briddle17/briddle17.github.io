// astro.config.mjs
// the main settings file for astro. astro reads this every time you run
// "npm run dev" or "npm run build".

import { defineConfig } from "astro/config";

export default defineConfig({
  // TODO (phase 3): set this to your live site address,
  // for example "https://<your-github-username>.github.io"
  // site: "TODO",

  // TODO (phase 3): this depends on the github repo name.
  //   - repo named "<your-github-username>.github.io" -> leave base out (the site lives at "/")
  //   - repo named "portfolio-site" -> set base: "/portfolio-site"
  // without the right base, links and the stylesheet break on github pages.
  // base: "TODO",
});
