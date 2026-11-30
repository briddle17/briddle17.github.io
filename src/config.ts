// config.ts
// site-wide switches. BaseLayout.astro reads these.

// true: the live site shows only a short "in progress" message on every page,
// and asks search engines not to list it.
// this only affects the built site (npm run build, and github pages).
// npm run dev always shows the real pages, so you can keep working on them.
// set this to false when the site is ready to show, then push.
export const UNDER_CONSTRUCTION = true;
