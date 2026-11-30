# Portfolio Site

## What the site is

My data portfolio, built with [Astro](https://astro.build) and hosted on GitHub Pages.
It has four pages: Home, Projects, About, and Resume.
Projects lists one write-up page per project.
Each write-up covers the problem, the data, the method, the reasons for each decision, and the results.

## Folder structure

```
portfolio-site/
├── .github/workflows/deploy.yml   # builds the site and publishes it on every push to main
├── public/                        # copied to the site as-is (images, PDFs)
│   └── images/                    # project images for the "image" front matter field
├── src/
│   ├── components/Navbar.astro    # the links at the top of every page
│   ├── layouts/BaseLayout.astro   # the shared page frame: head, stylesheet, navbar
│   ├── content/projects/          # one Markdown write-up per project
│   ├── content.config.ts          # the front matter fields every write-up must have
│   ├── config.ts                  # site-wide switches (the "in progress" mode)
│   ├── pages/                     # each file here becomes a page on the site
│   │   ├── index.md               # Home  (/)
│   │   ├── about.md               # About (/about/)
│   │   ├── resume.md              # Resume (/resume/)
│   │   └── projects/
│   │       ├── index.astro        # Projects list (/projects/), built automatically
│   │       └── [slug].astro       # template for each write-up (/projects/<name>/)
│   └── styles/global.css          # all colors, fonts, and spacing
├── astro.config.mjs               # Astro settings (site address and base path)
├── package.json                   # project name, npm scripts, and the Astro dependency
└── tsconfig.json                  # editor settings for type checking
```

## How to preview locally

Run these in a terminal inside `portfolio-site/`:

```
npm install      # first time only: downloads Astro into node_modules/
npm run dev      # starts a preview at http://localhost:4321
```

The preview reloads when you save a file. Press `Ctrl+C` to stop it.

Use `npm run build` and then `npm run preview` to test the finished site.
This is the same build that GitHub runs.

## How to add a new project

1. Copy any file in `src/content/projects/` and rename it, e.g. `my-new-project.md`.
   The file name sets the URL: `/projects/my-new-project/`.
2. Fill in the front matter. Every write-up needs all seven fields: `title`, `description`, `tags`, `status`, `image`, `repo`, `date`.
   - `status` must be `"completed"` or `"in-progress"`.
   - `tags` is a list: `["python", "sql"]`.
   - `image` is a path under `public/`, such as `"/images/my-new-project.png"`. Use `"TODO"` to show no image.
   - Put `date` in quotes: `"2026-12-01"`.
3. Write under the seven headings.

The Projects page finds the new file by itself, so you don't edit it.
If a field is missing or wrong, `npm run dev` shows an error that names the file.

## How to change the look

Edit the variables at the top of `src/styles/global.css` (colors, fonts, spacing, column width).
Every page uses that one file.

## "In progress" mode

`UNDER_CONSTRUCTION` in `src/config.ts` controls what the live site shows.

- **`true` (now):** Every page on the live site shows only a short "Portfolio in progress" message, with no navbar.
  The site also asks search engines not to list it.
- **`false`:** The live site shows the real pages.

The switch only affects the built site: `npm run build`, `npm run preview`, and GitHub Pages.
`npm run dev` always shows the real pages, so you can keep working while the live site stays hidden.

When the site is ready, set it to `false` and push.

## How to deploy

1. Push this repo to GitHub.
2. One time only: on GitHub, go to **Settings → Pages → Source** and pick **GitHub Actions**.
3. In `astro.config.mjs`, set `site`, and also `base` if the repo is not named `<username>.github.io`.
4. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes the site.
   Watch it run on the repo's **Actions** tab.
