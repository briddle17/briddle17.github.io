# Portfolio Site

## What the site is

My data portfolio, built with [Astro](https://astro.build) and hosted on GitHub Pages.
It has four pages: Home, Projects, About, and Resume.
Projects lists one write-up page per project, and a project can also have a walkthrough page that tours the app itself.
Each write-up covers the problem, the data, the method, the reasons for each decision, and the results.

## Folder structure

```
portfolio-site/
├── .github/workflows/deploy.yml     # builds the site and publishes it on every push to main
├── public/                          # copied to the site as-is (fonts, images, PDFs)
│   ├── fonts/                       # Schibsted Grotesk, self-hosted .woff2 files
│   ├── robots.txt                   # allows every crawler and points them at the sitemap
│   └── images/                      # one folder per walkthrough (fantasy-projections-walkthrough/,
│                                    # job-pipeline-walkthrough/) for its screenshots
├── src/
│   ├── components/
│   │   ├── SidePanel.astro          # the name, nav links and contact details in the left panel
│   │   ├── TitleBand.astro          # the title and lead sentence at the top of a page
│   │   ├── CareerTimeline.astro     # the dated career rows on About
│   │   ├── IntervalChart.astro      # the FantasyProjections dot-and-interval chart
│   │   ├── CountBars.astro          # the job-search-pipeline bar chart
│   │   ├── CfpbCharts.astro         # the three charts on the CFPB data brief,
│   │   │                            # picked with chart="volume|issues|companies"
│   │   └── ResultsStatement.astro   # the headline results block on Home
│   ├── layouts/
│   │   ├── BaseLayout.astro         # the shared page frame: head, stylesheet, side panel, footer
│   │   └── ProseLayout.astro        # BaseLayout plus a title band and a narrow reading column,
│   │                                # for Markdown pages that are mostly prose
│   ├── content/projects/            # one Markdown or MDX write-up per project
│   ├── content.config.ts            # the front matter fields a write-up may and must have
│   ├── config.ts                    # site-wide switches, the contact details, and the
│   │                                # one copy of the "In progress" project list
│   ├── pages/                       # each file here becomes a page on the site
│   │   ├── index.astro              # Home   (/)
│   │   ├── about.astro              # About  (/about/)
│   │   ├── resume.astro             # Resume (/resume/)
│   │   ├── 404.astro                # the not-found page GitHub Pages serves
│   │   ├── og/[...slug].png.ts      # draws one social card per page at build time
│   │   └── projects/
│   │       ├── index.astro          # Projects list (/projects/), built from the collection
│   │       ├── [slug].astro         # template for each write-up (/projects/<name>/)
│   │       ├── fantasy-projections/walkthrough.md   # /projects/fantasy-projections/walkthrough/
│   │       └── job-search-pipeline/walkthrough.md
│   └── styles/global.css            # all colors, fonts, and spacing
├── astro.config.mjs                 # Astro settings (site address, MDX, sitemap)
├── package.json                     # project name, npm scripts, and the dependencies
└── tsconfig.json                    # editor settings for type checking
```

Note the two kinds of Markdown. Files in `src/content/projects/` are *content*: Astro
validates their front matter and `[slug].astro` renders them. The `walkthrough.md`
files live in `src/pages/` and are *pages*: they pick their own layout in front matter
(`layout: ../../../layouts/ProseLayout.astro`) and become a URL directly.

Two things in the build are generated rather than written:

- **Social cards.** `src/pages/og/[...slug].png.ts` renders a PNG per page with Satori
  and resvg, so `/og/home.png`, `/og/projects.png` and `/og/<write-up-slug>.png` exist
  without anyone designing them. Each page passes its own `ogImage` to `BaseLayout`.
- **Sitemap.** `@astrojs/sitemap` writes `dist/sitemap-index.xml` and `dist/sitemap-0.xml`
  from the pages Astro actually built, skipping `/og/`. It needs the `site` setting in
  `astro.config.mjs` to make full URLs, so leave that filled in. `public/robots.txt`
  points crawlers at it.

## How to preview locally

Run these in a terminal inside `portfolio-site/`:

```
npm install      # first time only: downloads Astro into node_modules/
npm run dev      # starts a preview at http://localhost:4321
```

The preview reloads when you save a file. Press `Ctrl+C` to stop it.

Use `npm run build` and then `npm run preview` to test the finished site.
This is the same build that GitHub runs.

## How to add a new project write-up

1. Copy any file in `src/content/projects/` and rename it, e.g. `my-new-project.md`.
   The file name sets the URL: `/projects/my-new-project/`. Use `.mdx` instead if the
   write-up places a chart component inline — MDX is installed, so a write-up can
   `import` a component and drop it into the section that frames it.
2. Fill in the front matter. Four fields are required on every write-up:
   - `title` — text.
   - `description` — text, one sentence; it becomes the lead under the title.
   - `tags` — a list: `["python", "sql"]`.
   - `status` — exactly `"completed"` or `"in-progress"`.

   The rest are optional, with defaults:
   - `date` — a real date in quotes, `"2026-12-01"`, parsed into a Date. Leave the
     field out on a draft rather than writing a placeholder in it.
   - `repo` — the full GitHub URL.
   - `draft` — defaults to `false`.
   - `order` — the position on `/projects/`, lowest first; defaults to `99`, which
     falls to the back and sorts by title.
   - `featured` — defaults to `false`. `true` puts the write-up in "Selected projects"
     on Home, in `order`.
   - `homeSummary` — the one-paragraph pitch Home shows under that heading, shorter
     and more direct than `description`, which it falls back to.
   - `claim` — the claim-and-proof block on `/projects/`: `heading` (the finding, not
     the project name), `body` (a list, one paragraph per entry), and optionally
     `walkthrough` (a site-relative path such as
     `"/projects/my-new-project/walkthrough/"`) and `walkthroughLabel` (the link text,
     default "See the walkthrough").
   - `chart` — which component backs the claim on `/projects/`: `"interval"`,
     `"counts"` or `"cfpb"`. With no chart the section runs full width instead of two
     columns, so the second column never sits empty.
   - `categories` — a list of the buckets the filter bar is built from. Keep to the
     four role-aligned ones already in use: `"SQL & BI"`, `"Payments & Risk"`,
     `"Forecasting & ML"`, `"LLM & Automation"`.
   - `executiveSummary` — `bottomLine`, `findings` (one or more) and optional `scope`,
     rendered above the body on the write-up page.

   For `repo`, **leave the field out entirely** until there is a real URL. The pages
   only render it when it is present, so an omitted field never produces a dead link.
3. Write the body under the seven headings.

Nothing on either page is keyed off the file name any more. `/projects/` reads
`claim`, `chart` and `categories` straight off the front matter, and Home reads
`featured` and `homeSummary`, so a write-up with those fields filled in gets its full
section — claim text, chart, walkthrough link, filter pills — with no code change.
A write-up with no `claim` still gets a listing and a page, using the title as the
heading and `description` as the body text.

The one list that is not in the collection is **In progress**, in
`IN_PROGRESS_PROJECTS` in `src/config.ts` — those projects have no write-up to render
yet. Each row carries a short `summary` for Home and a fuller `detail` for the block
at the foot of `/projects/`, and both pages import the same array, so they cannot
disagree.

Set `draft: true` to hide a write-up from `/projects/` and skip building its page
entirely, so nothing can link to a half-written one. Remove it (or set it to `false`)
to publish.

If a required field is missing or has the wrong type, `npm run dev` stops and names
the file.

## The filter bar on `/projects/`

Above the project list, a squared-off pill per `categories` value plus an **All** pill.
Clicking one hides the sections that do not carry that category, flips `aria-pressed`,
and rewrites the URL with `history.replaceState` so the filtered view can be linked to
and shared: `?tag=sql`, `?tag=payments`, `?tag=ml`, `?tag=llm`, and no `?tag` at all on
All. The short names come from `CATEGORY_SLUGS` at the top of
`src/pages/projects/index.astro`; a category with no entry there falls back to a slug of
its own label.

Loading `/projects/?tag=sql` arrives pre-filtered. The match takes the exact slug first,
then anything that reads like it (case-insensitive, against both the slug and the
label), so a hand-typed `?tag=SQL` still lands somewhere sensible; a tag that matches
nothing shows everything and the URL is cleaned up. While a filter is on, a quiet
`aria-live="polite"` line reports "Showing 2 of 4 projects" with a **Show all** reset.

It is one `<script>` in that page with no dependencies, and the whole list is already in
the HTML. With JavaScript off, every project is shown, which is the default state
anyway. The "In progress" block carries no `data-categories`, so filtering never hides
it.

## How to change the look

Edit the variables at the top of `src/styles/global.css` (colors, fonts, spacing,
column width). Every page uses that one file. The font files it points at are in
`public/fonts/`.

## Site-wide switches: `src/config.ts`

This file holds three exports.

### `UNDER_CONSTRUCTION`

Controls what the live site shows.

- **`true`:** Every page on the live site shows only a short "Portfolio in progress"
  message, with no side panel. The site also asks search engines not to list it.
- **`false` (now):** The live site shows the real pages.

The switch only affects the built site: `npm run build`, `npm run preview`, and GitHub Pages.
`npm run dev` always shows the real pages, so you can keep working while the live site stays hidden.

The site is live, so this stays `false`. Set it back to `true` and push if you ever need to
take the site down while you rework it.

### `SITE`

The one copy of the name and contact details, read by `BaseLayout.astro` and
`SidePanel.astro`: `name`, `role`, `location`, `relocation`, `email`, `phone`,
`github`, `linkedin`, `resumePdf`. Edit them here and every page follows.

`name`, `role`, `location`, `relocation`, `email`, `github` and `phone` are always
filled. The last two fields are switches: both are set now, and clearing either one
needs no other edit.

- **`linkedin`** — currently the full profile URL, so a "LinkedIn" link appears in the
  side panel and the mobile footer on every page. Set it to `''` and no link is
  rendered anywhere, so there is never a dead link.
- **`resumePdf`** — currently `"/brennan-riddle-resume.pdf"`, a PDF in `public/`, so the
  Resume page offers the download. Set it to `''` and the page just shows the written
  resume.

### `IN_PROGRESS_PROJECTS`

The projects with no write-up yet, in the order both pages list them, each with a short
`summary` for Home and a fuller `detail` for `/projects/`. See the note at the end of
"How to add a new project write-up". Move a project out of here and into
`src/content/projects/` once it has a result to report.

## How to deploy

1. Push this repo to GitHub.
2. One time only: on GitHub, go to **Settings → Pages → Source** and pick **GitHub Actions**.
3. In `astro.config.mjs`, set `site`, and also `base` if the repo is not named `<username>.github.io`.
4. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes the site.
   Watch it run on the repo's **Actions** tab.
