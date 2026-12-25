// config.ts
// site-wide switches and the one copy of the contact details.
// BaseLayout.astro and SidePanel.astro read these.

// true: the live site shows only a short "in progress" message on every page,
// and asks search engines not to list it.
// this only affects the built site (npm run build, and github pages).
// npm run dev always shows the real pages, so you can keep working on them.
// set this to false when the site is ready to show, then push.
//
// now false: the home page and the four published write-ups read the way they
// should, so the live site is public. set it back to true if you ever need to
// take the site down while you rework it.
export const UNDER_CONSTRUCTION = false;

// the details that appear in the side panel, the footer and the page titles.
// edit them here once and every page follows.
//
// github and phone are always filled, so they render everywhere without a
// switch: github in the side panel, the mobile footer and the resume contact
// line; phone on the resume only.
//
// linkedin and resumePdf are the two switches you can flip without touching
// any other file. both are filled now; set either back to "" to hide it:
//
//   linkedin:  paste the full profile url (https://www.linkedin.com/in/...)
//              and a "LinkedIn" link appears in the side panel and in the
//              mobile footer, on every page. leave it "" and no link is
//              rendered anywhere, so there is never a dead link.
//
//   resumePdf: paste the path to the pdf in public/ (e.g. "/brennan-riddle.pdf")
//              and the resume page can offer the download. leave it "" and the
//              page just shows the written resume.
export const SITE = {
  name: 'Brennan Riddle',
  role: 'BI and analytics engineering for payments and financial data',
  location: 'Knoxville, TN',
  relocation: 'Open to relocation',
  email: 'brennannriddle@gmail.com',
  phone: '(615) 962-2215',
  github: 'https://github.com/briddle17',
  linkedin: 'https://www.linkedin.com/in/brennannriddle',
  resumePdf: '/brennan-riddle-resume.pdf',
};

// the projects that have no write-up yet, in the order both pages list them.
// they are not in src/content/projects/ because there is nothing to render: a
// write-up only exists once it has a result to report. until then this is the
// one place the list lives, so home and /projects/ can never disagree about
// what is being built.
//
// each row carries two lengths of the same description, because the two pages
// give them different room:
//   summary - one line, for the "In progress" rows on home
//   detail  - the fuller paragraph, for the block at the foot of /projects/
export const IN_PROGRESS_PROJECTS = [
  {
    title: 'CFPB Complaints Monitor',
    summary:
      'Tracks consumer financial complaint trends and institution response patterns with Postgres, dbt, and Tableau.',
    detail:
      "Consumer financial complaint trends and institution response patterns, loaded into Postgres and modeled in dbt with tests on every source and staging layer, then surfaced in Tableau. The 12-month payments brief above is the published first slice of this data; the scheduled dbt-and-Tableau monitor around it is still being built.",
  },
  {
    title: 'NYC AP Warehouse',
    summary:
      'Models municipal accounts-payable disbursements into a tested dimensional warehouse with Postgres, dbt, and Power BI.',
    detail:
      'Municipal accounts-payable disbursements modeled into a dimensional warehouse in Postgres and dbt: conformed dimensions, a documented fact grain, and schema tests in CI, reported through Power BI.',
  },
  {
    title: 'Card Fraud Strategy',
    summary:
      'End-to-end transaction fraud modeling, threshold cost analysis, and drift monitoring in Python.',
    detail:
      'End-to-end transaction fraud modeling in Python: feature engineering, threshold selection against a cost matrix instead of a single score, and drift monitoring on the deployed model.',
  },
];
