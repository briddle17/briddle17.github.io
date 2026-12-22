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
│   └── images/                      # project images for the "image" front matter field,
│                                    # plus one folder per walkthrough (ffapp-walkthrough/,
│                                    # job-pipeline-walkthrough/) for its screenshots
├── src/
│   ├── components/
│   │   ├── SidePanel.astro          # the name, nav links and contact details in the left panel
│   │   ├── TitleBand.astro          # the title and lead sentence at the top of a page
│   │   ├── CareerTimeline.astro     # the dated career rows on About
│   │   ├── IntervalChart.astro      # the FFApp dot-and-interval chart
│   │   ├── CountBars.astro          # the job-search-pipeline bar chart
│   │   ├── CfpbCharts.astro         # the three charts on the CFPB data brief,
│   │   │                            # picked with chart="volume|issues|companies"
│   │   └── ResultsStatement.astro   # the headline results block on Home
│   ├── layouts/
│   │   ├── BaseLayout.astro         # the shared page frame: head, stylesheet, side panel, footer
│   │   └── ProseLayout.astro        # BaseLayout plus a title band and a narrow reading column,
│   │                                # for Markdown pages that are mostly prose
│   ├── content/projects/            # one Markdown write-up per project
│   ├── content.config.ts            # the front matter fields a write-up may and must have
│   ├── config.ts                    # site-wide switches and the one copy of the contact details
│   ├── pages/                       # each file here becomes a page on the site
│   │   ├── index.astro              # Home   (/)
│   │   ├── about.astro              # About  (/about/)
│   │   ├── resume.astro             # Resume (/resume/)
│   │   └── projects/
│   │       ├── index.astro          # Projects list (/projects/), built from the collection
│   │       ├── [slug].astro         # template for each write-up (/projects/<name>/)
│   │       ├── ffapp/walkthrough.md             # /projects/ffapp/walkthrough/
│   │       └── job-search-pipeline/walkthrough.md
│   └── styles/global.css            # all colors, fonts, and spacing
├── astro.config.mjs                 # Astro settings (site address and base path)
├── package.json                     # project name, npm scripts, and the Astro dependency
└── tsconfig.json                    # editor settings for type checking
```

Note the two kinds of Markdown. Files in `src/content/projects/` are *content*: Astro
validates their front matter and `[slug].astro` renders them. The `walkthrough.md`
files live in `src/pages/` and are *pages*: they pick their own layout in front matter
(`layout: ../../../layouts/ProseLayout.astro`) and become a URL directly.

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
   The file name sets the URL: `/projects/my-new-project/`.
2. Fill in the front matter. Five fields are required on every write-up:
   - `title` — text.
   - `description` — text, one sentence; it becomes the lead under the title.
   - `tags` — a list: `["python", "sql"]`.
   - `status` — exactly `"completed"` or `"in-progress"`.
   - `date` — a string, in quotes: `"2026-12-01"`.

   Four more are optional, with defaults:
   - `image` — a path under `public/`, such as `"/images/my-new-project.png"`.
   - `repo` — the full GitHub URL.
   - `draft` — defaults to `false`.
   - `order` — the position on `/projects/`, lowest first; defaults to `99`, which
     falls to the back and sorts by title.

   For `image` and `repo`, **leave the field out entirely** until there is a real path
   or URL. The pages only render them when they are present, so an omitted field never
   produces an empty image or a dead link. Older write-ups use the string `"TODO"` as a
   placeholder and `[slug].astro` still treats that as missing, but there is no reason
   to write it in a new file.
3. Write the body under the seven headings.

The write-up appears on `/projects/` and gets its own page automatically, with the
title as the heading and the `description` as the body text. That fallback needs no
code changes.

Anything richer is wired by slug, because the content files are plain Markdown —
**MDX is not installed**, so a `.md` write-up cannot import or place a component
itself. Three things are keyed off the file name (the slug) in code:

- **The chart on the write-up page** — in `src/pages/projects/[slug].astro`, the
  `hasChart` check and the two `project.id === '...'` lines that pick `IntervalChart`
  or `CountBars`.
- **The claim summary and chart on `/projects/`** — in
  `src/pages/projects/index.astro`, the `claims` record holds the finding headline,
  the body paragraphs and the optional walkthrough link for each slug, and the same
  `project.id === '...'` lines choose the chart.
- **The figure caption** — in `[slug].astro`, the `figures` record holds the `alt`
  text and `caption` for the front-matter image. A write-up with an image but no entry
  here still renders it, using the title as alt text, so adding an image never breaks
  the build.

So: add the Markdown file to get a listing and a page; add a slug entry in those two
files to get the claim text, a chart, or a described figure.

Set `draft: true` to hide a write-up from `/projects/` and skip building its page
entirely, so nothing can link to a half-written one. Remove it (or set it to `false`)
to publish.

If a required field is missing or has the wrong type, `npm run dev` stops and names
the file.

## How to change the look

Edit the variables at the top of `src/styles/global.css` (colors, fonts, spacing,
column width). Every page uses that one file. The font files it points at are in
`public/fonts/`.

## Site-wide switches: `src/config.ts`

This file holds two exports.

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
filled. The last two fields are switches — empty on purpose, and flipping one needs no
other edit:

- **`linkedin`** — paste the full profile URL (`https://www.linkedin.com/in/...`) and a
  "LinkedIn" link appears in the side panel and the mobile footer on every page. Leave
  it `''` and no link is rendered anywhere, so there is never a dead link.
- **`resumePdf`** — paste the path to a PDF in `public/` (e.g. `"/brennan-riddle.pdf"`)
  and the Resume page can offer the download. Leave it `''` and the page just shows the
  written resume.

## How to deploy

1. Push this repo to GitHub.
2. One time only: on GitHub, go to **Settings → Pages → Source** and pick **GitHub Actions**.
3. In `astro.config.mjs`, set `site`, and also `base` if the repo is not named `<username>.github.io`.
4. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes the site.
   Watch it run on the repo's **Actions** tab.
