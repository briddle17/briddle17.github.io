---
title: "Fantasy Football Projections"
description: "Weekly projections that beat a recent-average baseline by 7% on four held-out seasons, in whatever scoring a league uses."
tags: ["Forecasting", "Probabilistic evaluation", "Backtesting", "Python"]
status: "completed"
image: "/images/fantasy-projections-range-coverage.png"
repo: "https://github.com/briddle17/FantasyProjections"
date: "2026-12-21"
order: 1
---

**The projections are about 7% more accurate than a player's own recent average, at every position and in every common scoring format, and they held up when I used them live.** The outcome ranges are honest, and they now widen for players who have actually been volatile, though that still mostly tracks how high the projection is. Questionable players also get a tested probability of playing instead of a guess, which was the largest remaining source of live error.

## Problem

Fantasy platforms show projections, and sometimes a floor and ceiling, but rarely say how accurate either one is. I wanted projections I could check: built only from free public data, tested on seasons they never saw, and usable in any league's scoring.

## Approach

- **Data:** free nflverse player stats and betting lines, 2019–2026, plus injury and practice reports back to 2016 for the injury models.
- **Top-down model:**
  1. Betting lines set each team's expected points.
  2. Expected points set team volume.
  3. Team volume sets each player's share and efficiency.
  4. Those give the player's stat line.
- **Stat lines, not points.** The model projects yards, catches and touchdowns. Each league's own scoring rules turn them into points, so one projection serves half-PPR, PPR, standard or custom rules.
- **Honest test:** settings were tuned on 2019–2022, and the model was judged once on 2023–2026. Every feature uses only games played before the one being projected. The model refits once a year on an expanding window, and when it re-projects a past week it is rebuilt from the data that existed that week.

## Why I made these decisions

- **The baseline is the number people eyeball:** a player's recency-weighted average. A model has to beat it to be worth using. I tuned how much recency, too: a 16-week memory beats the usual 4-week one on the tuning years (6.91 vs 7.19 RMSE), and the model still beats that fairer baseline (6.65).
- **Tune once, judge once,** so the held-out result can't be tuned against.
- **Check coverage and sharpness together.** A range that ignores the player entirely still covers 80% of results. So I also checked how narrow the ranges are, and whether they separate players.

## Results

| Position | Player-games | RMSE, model | RMSE, baseline | Reduction (95% CI) |
|---|---:|---:|---:|---|
| QB | 2,044 | 7.64 | 8.51 | 10.2% (6.8 to 13.4) |
| RB | 3,194 | 6.60 | 7.00 | 5.7% (4.4 to 7.1) |
| WR | 4,797 | 6.39 | 6.79 | 6.0% (4.8 to 7.2) |
| TE | 1,777 | 5.56 | 5.94 | 6.4% (4.6 to 8.5) |
| **All** | **11,812** | **6.56** | **7.06** | **7.0% (5.7 to 8.2)** |

Four held-out seasons, half-PPR. The gain holds in full PPR (6.4%) and standard (7.7%).

- **Live:** four weeks of 2026 (weeks 9–12) scored in line with the backtest (RMSE 6.74 vs 6.66). The main cost in practice was players ruled out after the last projection, which is what the injury models below are for.
- **Questionable players now get a probability, not a coin flip.** A model fit on 2016–2023 and scored on 340 Questionable games in 2024–2026 cuts the held-out Brier score to 0.196, against 0.329 for the usual assumption that a Questionable player plays. It reads the practice report: a player who took a Full practice plays about 90% of the time, Limited 70%, and a player who did not practice 53%. Doubtful means roughly 0.3%. That probability is priced into the projection, the range and the simulations, and it refreshes every 4 minutes starting 90 minutes before kickoff.
- **Return timetables for players already out.** A Kaplan–Meier model over 861 injuries from 2016–2025, fit on 2016–2023 and scored on 2024–2025, reaches a held-out Brier score of 0.155 against 0.227 for the fixed rule it replaced.
- **Ranges:** the 80% ranges contain 79.7% of results.
  - They are only 3% sharper than a projection plus a fixed spread.
  - **Player-level spread now works.** Widening each range by how much a player has actually bounced around (a shrunk past standard deviation, plus his projected share of team touchdowns) lifted coverage for the most volatile third of players from 79.5% to 80.3% and improved the ceiling score (P90 pinball 1.2509 → 1.2479).
  - Honestly, the ceiling still ranks players close to the way the projection does: players who have been volatile are mostly the players who are projected high, so the two are hard to separate.
  - QBs and kickers still clear their ceiling about 13% of the time instead of 10%. Tracing it, the cause is the 2023–26 level and scale drifting from the tuning years, not the shape of the range.
- **Correlation, two things that didn't work.** Receiver role tiers do split correlation with the quarterback (0.305 for a top target vs 0.204 for depth), and a Student-t copula is the textbook fix for shared bad weeks. I tested both on 3,120 paired stacked matchups and left both off: neither beat the plain Gaussian copula out of sample.
- **The advice agrees with itself.** Receipts grades a lineup against the lineup that maximized win chance, which is what Today and the Optimizer recommend, at 20,000 simulations. The League Analyzer now reports how uncertain its schedule-luck number is, so a team isn't called lucky on noise.
- **Basketball:** absences now persist within a week instead of being redrawn each game, which pulled the weekly games-played variance from 0.42 of the real figure to 0.93. Minutes freed by a sitting player are handed to his actual backups, which removed a −0.31 point bias when two or more rotation teammates sit; a separate usage bump was tested and dropped for counting the same effect twice.
  - **Every format is backtested too.** Ten weeks of 2025–26 gave 300 matchups, 2,700 category outcomes and 600 best-ball rosters. Per-category win chances score 0.1858 on Brier against 0.2461 for always saying 0.5, and whole-matchup win chances score 0.1833 against 0.2467.
  - **The best-ball play-rate bias is fixed.** Totals used to run 43.9 points high on a realized 592.9, because the box score omits the team games a player sat out, so drafted stars were given a 0.836 chance to play when they actually played 0.737 of the time. Fitting the model on every team game instead of only the listed rows brought the pool's predicted play rate to 0.752 against 0.737 actual, and the weekly total bias from +43.9 to +5.4. The category and matchup Brier scores improved with it, from 0.1925 and 0.1988.
  - **The NBA win chances are still overconfident at the extremes,** so the interface clamps them to 2–98% rather than showing a certainty the backtest does not support.

## What I would do next

- **Recalibrate the ranges on recent seasons,** to close the QB and kicker overshoot.
- **A ceiling that separates boom from bust** beyond what the projection already implies.
- **Validate the live injury refresh over a full season,** since the play-probability model is scored on past seasons and has only run live for a few weeks.
- **Tighten the remaining NBA overconfidence at the extremes,** which is now variance rather than availability.
- **A full season of live scoring.**

## Links

- **App tour:** [a walkthrough with screenshots](/projects/fantasy-projections/walkthrough/).
- **Code and full evaluation:** the [repository](https://github.com/briddle17/FantasyProjections) is public, and `docs/EVALUATION.md` holds the evaluation write-up with every table, the range analysis, and the steps to reproduce the backtest.
- **Data:** nflverse (free, public), 2019–2026.
