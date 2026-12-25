// og/[...slug].png.ts
// the social cards. one 1200x630 png per page, drawn here at build time and
// written straight into dist/og/, so the live site serves plain static images
// and nothing renders at request time.
//
// how it works: satori turns a small layout tree into an svg (it lays the text
// out with real font metrics, which is why the .woff files are loaded below),
// then @resvg/resvg-js rasterises that svg to png. woff2 will not work here,
// satori reads ttf/otf/woff only, so these come from @fontsource rather than
// the woff2 files in public/fonts/.
//
// the design follows the site: navy strip with a teal accent down the left,
// warm paper canvas, teal kicker, heavy ink title, muted lead, and a rule
// above the address at the foot.

import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { SITE } from '../../config';

export const prerender = true;

const PALETTE = {
  paper: '#faf9f6',
  ink: '#161b22',
  muted: '#525b66',
  navy: '#16232e',
  teal: '#0b5d6b',
  border: '#d8d5cc',
};

const WIDTH = 1200;
const HEIGHT = 630;

// createRequire resolves through node_modules the same way on windows and on
// the ubuntu runner, so no relative ../../ path has to be kept in step here
const require = createRequire(import.meta.url);
const fontFile = (weight: 400 | 700 | 800) =>
  readFileSync(
    require.resolve(
      `@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-${weight}-normal.woff`,
    ),
  );

const fonts = [
  { name: 'Schibsted Grotesk', data: fontFile(400), weight: 400 as const, style: 'normal' as const },
  { name: 'Schibsted Grotesk', data: fontFile(700), weight: 700 as const, style: 'normal' as const },
  { name: 'Schibsted Grotesk', data: fontFile(800), weight: 800 as const, style: 'normal' as const },
];

// satori has no jsx here, so elements are written as plain objects
const h = (type: string, props: Record<string, unknown>, ...children: unknown[]) => ({
  type,
  props: { ...props, children: children.length === 1 ? children[0] : children },
});

// a hard stop on length before satori ever sees the string: the line clamps
// below handle the rest, but this keeps a very long description from pushing
// the card out of shape
const clip = (text: string, limit: number) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:·-]$/, '')}…`;
};

// long titles step down a size rather than wrapping past three lines
const titleSize = (title: string) => {
  if (title.length > 58) return 54;
  if (title.length > 38) return 64;
  return 76;
};

// display:-webkit-box + line clamp is what satori reads for "stop after n lines"
const clamp = (lines: number) => ({
  display: '-webkit-box',
  '-webkit-box-orient': 'vertical',
  '-webkit-line-clamp': lines,
  overflow: 'hidden',
});

type Card = { kicker: string; title: string; description: string };

const card = ({ kicker, title, description }: Card) =>
  h(
    'div',
    {
      style: {
        width: WIDTH,
        height: HEIGHT,
        display: 'flex',
        backgroundColor: PALETTE.paper,
        fontFamily: 'Schibsted Grotesk',
      },
    },
    // the navy strip, with the teal accent sitting at its foot
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          width: 88,
          height: HEIGHT,
          backgroundColor: PALETTE.navy,
        },
      },
      h('div', { style: { width: 88, height: 150, backgroundColor: PALETTE.teal } }),
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexGrow: 1,
          // no explicit height here: satori sizes a height like content-box,
          // so 630 plus the padding would push the foot off the bottom of the
          // card. stretching inside the 630-tall row is what keeps it in.
          padding: '66px 72px 56px 72px',
        },
      },
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column' } },
        h(
          'div',
          {
            style: {
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: 'uppercase',
              color: PALETTE.teal,
              ...clamp(1),
            },
          },
          clip(kicker, 62),
        ),
        h(
          'div',
          {
            style: {
              marginTop: 30,
              fontSize: titleSize(title),
              fontWeight: 800,
              lineHeight: 1.1,
              color: PALETTE.ink,
              ...clamp(3),
            },
          },
          clip(title, 110),
        ),
        h(
          'div',
          {
            style: {
              marginTop: 30,
              fontSize: 30,
              fontWeight: 400,
              lineHeight: 1.42,
              color: PALETTE.muted,
              ...clamp(3),
            },
          },
          clip(description, 190),
        ),
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: `2px solid ${PALETTE.border}`,
            paddingTop: 26,
            fontSize: 24,
          },
        },
        h('div', { style: { fontWeight: 700, color: PALETTE.ink } }, 'briddle17.github.io'),
        h('div', { style: { color: PALETTE.muted } }, SITE.name),
      ),
    ),
  );

const SITE_KICKER = `${SITE.name} · Portfolio`;

export async function getStaticPaths() {
  const pages: { slug: string; card: Card }[] = [
    {
      slug: 'home',
      card: {
        kicker: SITE_KICKER,
        title: SITE.role,
        description:
          'Production SQL pipelines and reporting layers, and the tests that keep them honest. Most recently on 100M+ payment records at Enumerate.',
      },
    },
    {
      slug: 'projects',
      card: {
        kicker: SITE_KICKER,
        title: 'Projects',
        description:
          'Analytics engineering and modeling write-ups. Every one has a baseline it had to beat, and says where it fell short.',
      },
    },
    {
      slug: 'about',
      card: {
        kicker: SITE_KICKER,
        title: 'About',
        description: `${SITE.role}. Based in ${SITE.location}, open to relocation.`,
      },
    },
    {
      slug: 'resume',
      card: {
        kicker: SITE_KICKER,
        title: 'Resume',
        description: `${SITE.name} — ${SITE.role}. Experience, projects, tools and education on one page.`,
      },
    },
  ];

  // one card per published write-up; drafts have no page, so they get no card
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  for (const project of projects) {
    const status = project.data.status === 'completed' ? 'Completed' : 'In progress';
    pages.push({
      slug: project.id,
      card: {
        // two tags, not every one: the kicker is a single uppercase line and
        // a third tag usually runs past the right edge
        kicker: [status, ...project.data.tags.slice(0, 2)].join(' · '),
        title: project.data.title,
        // the conclusion if the write-up states one, the blurb otherwise
        description:
          project.data.executiveSummary?.bottomLine ?? project.data.description,
      },
    });
  }

  return pages.map((page) => ({ params: { slug: page.slug }, props: { card: page.card } }));
}

export const GET: APIRoute = async ({ props }) => {
  const svg = await satori(card(props.card as Card) as never, {
    width: WIDTH,
    height: HEIGHT,
    fonts,
  });

  const png = new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } })
    .render()
    .asPng();

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
