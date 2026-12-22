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
