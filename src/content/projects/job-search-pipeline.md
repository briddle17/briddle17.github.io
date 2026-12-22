---
title: "Job Search Pipeline"
description: "Evaluating LLM filters against my own labels: they almost never throw out a good posting, and I measured what they miss."
tags: ["LLM evaluation", "Classification metrics", "TypeScript", "Ollama"]
status: "completed"
date: "2026-12-21"
order: 2
---

**The pipeline's filters almost never throw out a good posting.** Each filter wrongly removed between 0 and 3% of the good postings in its labeled sample. The price is that some bad postings get through, and I measured how many. Every filter step runs on a local model, so only the survivors reach Claude for grading.

Three things came out of testing them:

1. **The filters protect good postings.** On my own labels, the experience check wrongly killed 0 of 18 good postings and the remote check 1 of 40. Of 120 postings the title rules removed, 1 should have been kept.
2. **The misses are deliberate.** The experience check catches 70% of postings that ask for too much experience. The remote check is tuned the same way: it removes the clear mismatches and lets the ambiguous ones through. A bad posting that gets through costs me seconds in review. A good posting thrown out is gone for good.
3. **The grader ranks well but doesn't decide.** I graded my 30 labeled postings twice with the current rubric. In neither pass did it put an "apply" posting at the bottom or a "no" posting at the top; where it disagreed with my label it was one bucket off, never inverted. The deterministic filters in front of it mean it only ever sees postings worth grading, and moving the ranking math into code made its output reproducible enough to compare prompt versions at all.

## Problem

Job boards produce thousands of postings a week, and almost all are wrong for me. Reading them by hand is slow. Sending all of them to a frontier model is slow too, and wasteful. The question: can cheap rules and a free local model cut the list down without throwing out the jobs I'd want?

## Data

- Postings from 15 source adapters, about 12 of them enabled by default: LinkedIn, Greenhouse, Lever, Ashby, Workday, Himalayas, freehire.me, Oracle Cloud HCM, UltiPro/UKG, ADP WorkforceNow, SmartRecruiters, a public new-grad list, and my Simplify personal matches. The pipeline also auto-learns new ATS boards from the apply URLs I save.
- **Labels:** I labeled seeded random samples by hand:
  - 45 postings for the experience check (27 kill, 18 keep);
  - 45 for the remote check (5 kill, 40 keep);
  - 30 for the grader (13 apply, 4 maybe, 13 no).
- I also reviewed 60 postings the title rules kept and 120 they removed, and hand-scored 10 local-model summaries against the posting text.
- The code stays private: it holds my CV and scraped postings. This page reports metrics only.

## Method

1. **Rules first:** deduplication, posting age, and title keyword lists. In one sweep, the title stage removed 1,212 of the 1,254 postings that reached it.
2. **Local models second,** on the survivors: four narrow calls across two models run through Ollama with thinking off. qwen2.5:14b answers the remote mismatch question, reads the stated years of experience (required and preferred), and pulls pay out of unstructured text. gemma4:e4b writes the four-line WHAT/WHY/WHO/REQUIREMENTS summary.
3. **Review:** I triage the survivors in a 5-tab local review app. A free logistic-regression review-assist score sits beside each posting (time-honest AUC 0.62 to 0.71), flagging likely discards at p ≤ 0.10 and offering bulk discard only at p ≤ 0.05, where held-out precision was 100% on a small sample of 7 to 15 postings.
4. **Grading:** Claude Sonnet scores the postings I keep against my CV, in batches of 8 at medium effort. Batching cut token cost about 60% and ran about 40% faster than single calls. Low effort was tested and rejected: it dropped a healthcare exclusion and the staffing-agency flags, and moved 3 of 6 buckets. The model returns five 0–5 sub-scores, including employer_credibility, where a score of 2 or below caps the fit. Deterministic code then does the averaging, bucketing and every ranking adjustment: pay against a city floor, freshness and stale caps, staffing, a geography cap, an experience penalty, reach titles, and a promotion gate. Because all of that lives in code, reranking runs with zero LLM calls.

The local model ran each check 3 times per posting, and the majority vote counted. Intervals below are 95% Wilson intervals, which hold up at small sample sizes.

## Why I made these decisions

- **Recall on the keep class is the metric that matters.** A false kill is invisible: I never see the job. So every change had to hold keep recall near 100% first.
- **I removed a rule that looked clean.** A "no remote wording means not remote" rule had 0 false kills on 36 postings. On the labeled set, it wrongly killed 18 of 40 good postings. Removing it cut false kills to 1. The cost was kill recall, which I accepted.
- **Numbers that move ranking stay in code.** Model scores vary between runs. Pay floors, age penalties and bucket cutoffs are deterministic, so they don't.

## Results

| Model filter | Good postings kept | Bad postings caught | Speed |
|---|---|---|---|
| Experience check (cap: more than 3 years) | 18 of 18 (95% CI 82 to 100%) | 19 of 27 (70%, 95% CI 52 to 84%) | 0.6 s median per posting |
| Remote check | 39 of 40 (95% CI 87 to 100%) | the clear mismatches; too few labeled kills to put a rate on | about 3.5 s per posting |
| Claude grader | 0 of 13 "apply" placed in Pass, both passes | 0 of 13 "no" placed in Strong Fit, both passes | about 108 s per batch of 8 |

**The grader's misses are one bucket off, and its noise is now measured.**
- **One bucket off:** where it disagreed with my label, it was almost entirely "apply" postings landing one bucket down, in Worth a Look. It never crossed from one end of the scale to the other.
- **Noise:** the two passes put 28 of 30 postings in the same bucket. They changed 17% of sub-scores, against 28% for the older prompt. A single-pass check against the same rubric had been drifting enough that a 2-posting difference looked like a real change; running it twice and scoring the sub-scores showed it wasn't.

The title rules are instant. Of 120 postings they removed, 119 were right to remove (95% CI 95 to 100%). Of 60 they kept, 58 belonged (95% CI 89 to 99%).

**Why the experience check misses bad postings:**
- **Ranges.** For "4–7 years", the check reads the lower bound.
- **Two numbers.** It reads the required figure, not a higher preferred one.
- **No number stated.** A senior title is too senior even when the posting gives no number.

The check is scoped to stated years on purpose, so these misses are expected. Lowering the cap from 5 to 4 to 3 lifted kill recall from 26% to 48% to 70%, with zero false kills at each step.

**The local model is fast.** It runs on an 8 GB laptop GPU. Swapping the summary model and prompt cut the per-posting summary from 17.7 s to about 1.6 s. On a 10-posting benchmark, accuracy rose from 66 to 77 out of 80.

## What I would do next

- **Bigger labeled sets.** The remote check has only 5 true kills in its sample, which is too few to pin down how much it catches.
- **More grader labels.** At 30 postings, bucket agreement carries an interval wide enough that only the gross failures — an "apply" ranked last — are really being tested.
- **Re-label against the current cap.** My experience labels predate it.

## Links

- **App tour:** [a walkthrough with screenshots](/projects/job-search-pipeline/walkthrough/).
- Code: private, because it holds personal data and scraped postings. I can walk through it in an interview.
