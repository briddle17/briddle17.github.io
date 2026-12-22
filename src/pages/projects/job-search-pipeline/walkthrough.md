---
layout: ../../../layouts/ProseLayout.astro
title: "Job Search Pipeline: a walkthrough"
description: "A tour of the app: what to do today, which postings survived the filters, which to apply to next, and what happened after I did."
---

**The pipeline is a local app I built to run my own job search as a measured process:** pull postings from 15 sources, cut them down with rules and free local models, grade the survivors against my CV, and then rank what is left so each morning starts with a short list instead of a thousand tabs. This page tours the app. For how well the filters actually work and how I tested them, read the [evaluation write-up](/projects/job-search-pipeline/).

*Every screenshot on this page uses synthetic fixture data: 24 invented companies, generic analyst role titles, and placeholder contacts. No real postings, company names, posting text, or personal CV content appears anywhere below.*

## 1. Start on Today

![Today page: an 8-step daily checklist with outreach at the top, each step ticking itself off as the work is done, beside a daily target and streak counter](/images/job-pipeline-walkthrough/01-today.png)

Today is the landing screen and the only page I need to open first. It is an 8-step daily checklist that ticks itself off as the work gets done, ordered by what actually matters. Outreach comes first, because a referral beats a cold application. Then the scheduled Discover sweep, any follow-ups that came due, and the postings sitting in review. After that come the unsure ones waiting to be graded, the ranked To apply list, and anything I applied to outside the app, logged back in. An end-of-day summary closes it out.

Putting outreach at the top was deliberate. Left to myself I do the easy step, scrolling a queue, and skip the one that works.

Beside the checklist sit three numbers: the daily application target, a 7-day count, and a streak. The streak is the only gamified thing in the app, and it is there because a job search rarely falls apart in a single bad day. It falls apart over a quiet week.

## 2. Triage survivors in Review

![Review tab: each surviving posting shown as a four-line WHAT/WHY/WHO/REQUIREMENTS summary with Tier, Remote, pay-vs-floor and ATS chips, green reason chips and amber flag chips](/images/job-pipeline-walkthrough/02-review.png)

Review is where I see a posting for the first time. Instead of the posting itself, each card leads with the four-line summary gemma4:e4b wrote: WHAT the job is, WHY it exists, WHO they want, and the REQUIREMENTS. Four lines is enough to reject most postings without ever reading the original.

Chips carry the rest: Tier, Remote, pay against my city floor, and which ATS it came from. Green chips say why something survived; amber flag chips say what is off about it. A posting that cleared every filter but pays under the floor shows both at once, which is the point. I would rather see the tension than have the app hide the conflict and resolve it for me.

Triage is keyboard-only: **G** grade, **A** apply, **D** discard, **U** unsure, **J**/**K** to move. A pass of 40 postings takes a few minutes.

The review-assist chip shows the logistic-regression score, and it shows its own caveat. It offers bulk discard only at p ≤ 0.05, where held-out precision was 100%, but that was on 7 to 15 postings, which is not enough to trust unattended. So the chip advises and I still press the key.

## 3. Work down the To apply queue

![To apply queue: ranked roles each showing pay, Tier and Remote chips, an ATS badge, a time estimate in minutes, and apply-kit status, with Best fit and Quick wins sort buttons above](/images/job-pipeline-walkthrough/03-to-apply.png)

To apply is the ranked queue, and every row carries what I need to decide whether to start it now: pay, Tier and Remote, the ATS badge, a rough "~N min" estimate from how long that ATS usually takes, and the apply-kit status.

The apply kit is checked by deterministic code with no model in the loop: it verifies each claim in the kit against what my CV actually says, so a generated bullet cannot invent a year of experience I don't have.

Two sorts matter. **Best fit** orders by the grade. **Quick wins** orders by the time estimate, which is the sort I use when I have 20 minutes and the alternative is applying to nothing. A keyboard apply session walks the queue, and a Chrome MV3 extension autofills the forms, but I still read and submit each one myself.

## 4. Track outcomes and funnel rates in Applications

![Applications tab: a table of applications across 8 statuses with stale and ghosted flags, beside an expanded Measures panel showing weekly cohorts and response rates, several greyed out for small samples](/images/job-pipeline-walkthrough/04-applications.png)

Applications is the record of what happened. Each one moves through 8 statuses, follow-ups are scheduled automatically, and anything that goes quiet gets flagged stale and then ghosted rather than sitting in the list looking live.

Each row keeps the grader's Gaps & talking points, which is what the grading step is really for. The score matters less than having a plain sentence about what my CV doesn't cover, ready before a screening call. A contact finder sits alongside for the outreach step on Today.

The expanded Measures panel breaks applications into weekly cohorts with response rates. Any rate computed on fewer than 5 applications is greyed out. An early 50% response rate from 2 applications is the kind of number that would have had me rewriting a CV that was fine, so the app refuses to print it in black.

## 5. Run sweeps and grading from Runs

![Runs tab: Discover and Grade cards showing the last sweep result and a queue count, beside a scheduled-task status line and a tiered Maintenance menu](/images/job-pipeline-walkthrough/05-runs.png)

Runs is the machine room. The Discover card fires a sweep across the enabled adapters; the Grade card sends the queued survivors to Claude in batches of 8 and shows how many are waiting.

Discover runs on a Windows scheduled task each morning and makes zero Claude calls. All of the filtering is rules plus local models, so the expensive step only ever sees postings I chose to send. Refresh rankings re-sorts everything with zero LLM calls too, because the bucketing and every ranking adjustment live in deterministic code. Changing my pay floor re-ranks the whole list instantly.

The Maintenance menu is tiered by how destructive each action is, so clearing a cache and wiping the posting store are not adjacent buttons.

## How it's built

| Layer | Tools | Job |
|---|---|---|
| Sourcing | Bun, TypeScript, 15 source adapters | Fetching, deduplicating and normalizing postings |
| Local models | Ollama running qwen2.5:14b and gemma4:e4b, pinned digests | Remote check, years of experience, pay extraction, four-line summaries |
| Grading | Node ESM, Claude Sonnet in batches of 8, deterministic ranking | Sub-scores from the model, bucketing and ranking in code |
| Interface | Static HTML, JS and CSS, no build step | The five tabs above |
| Automation | Windows scheduled tasks, Chrome MV3 extension | Morning sweeps and form autofill |
| Tests | Over 2,600 automated tests across the discovery, grading and autofill suites | Filters, ranking math, adapters and form fills |

Models are pinned by digest, because an unannounced model update would change the filter behavior I measured.

## What it doesn't do yet

- **A human still applies.** Nothing auto-submits. The extension fills forms and I read and send each one.
- **The labeled sets are small.** The remote check has 5 true kills, and review-assist bulk discard was validated on 7 to 15 held-out postings. Both numbers are directional, not settled.
- **Single user, local files.** State lives in JSONL and JSON files on my machine. There is no account system and no server.
- **The code stays private.** It holds my CV and scraped posting text. I can walk through it in an interview.

**[Read how I tested the filters →](/projects/job-search-pipeline/)**
