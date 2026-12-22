---
layout: ../../../layouts/ProseLayout.astro
title: "FantasyProjections: a walkthrough"
description: "A tour of the app: who will score, who to start, who to pick up, and whether that decision was any good."
---

**FantasyProjections is a web app I built to answer the questions a fantasy football manager asks every week:** who will score, who should I start, who should I pick up, and was that decision any good? It connects to a real league, projects every player under that league's own scoring rules, and turns the projections into specific advice.

This page tours the app. For how accurate the projections are and how I tested them, read the [evaluation write-up](/projects/fantasy-projections/).

*The screenshots show my own leagues in December 2026. League, team and manager names are replaced with placeholders.*

## 1. Start on Today

![Today page: every suggested move ranked by how much it changes the title odds, with an Injury Watch panel beside it](/images/fantasy-projections-walkthrough/today.png)

Today is the landing screen, and it is the one page that answers "what should I actually do." Every suggestion (a lineup swap, a waiver claim, a trade) is ranked in the same unit: how much it changes my chance of winning the title. That makes a start/sit call and a roster move directly comparable, instead of living on separate pages in different currencies.

Injury Watch sits beside it. Each Questionable player shows his probability of playing and the practice report behind it, written out plainly as "DNP Wed · Limited Thu," so I can see whether a 70% is a hopeful 70% or a trending-up one. It refreshes every 4 minutes once kickoff is 90 minutes away.

## 2. A projection for every player

![Projections page: a table of players with projected points, a bar for the likely range, and actual points](/images/fantasy-projections-walkthrough/projections.png)

Each row shows the projected points, a likely range, and the actual score once the game is over. The range is meant to hold 8 results in 10. The dark tick is the projection and the dot is what happened.

Connecting a league takes a Sleeper username or an ESPN football league ID, and ESPN basketball leagues connect by ID as well. The app reads each league's scoring rules and applies them everywhere, lists any rule it can't model, and lets me switch formats per league rather than assuming one shape for all of them.

## 3. See why the number is what it is

![Player page: five steps from game environment to fantasy points, beside the projected stat line](/images/fantasy-projections-walkthrough/why-this-number.png)

Clicking a player shows the projection being built, step by step:

1. **Game environment:** betting lines say how many points his team should score.
2. **Role:** his share of the team's targets or carries.
3. **Volume:** team plays times his share.
4. **Efficiency:** catch rate, yards and touchdowns per chance, pulled toward the position average so a few big plays don't dominate.
5. **Fantasy points:** the league's scoring applied to that stat line, then blended with an expert consensus when one is available.

## 4. See what changed since last week

![What Changed page: each projection move split into chance to play, volume, role, efficiency and consensus contributions](/images/fantasy-projections-walkthrough/changes.png)

A projection moving three points is only useful if I know why. What Changed breaks each move into its causes: chance to play, volume, role, efficiency, and consensus. A receiver gaining two points because his teammate is out is a different situation from one gaining two points because the market moved, and this page keeps me from treating them the same.

## 5. Turn projections into win odds

![Simulation result: 47 percent against 53 percent, with two overlapping score distributions](/images/fantasy-projections-walkthrough/matchup.png)

A 3-point edge sounds decisive until you see how much weekly scores vary. The app simulates each matchup 20,000 times and reports a win chance. In this example, a lineup projected 3.4 points behind still wins 47% of the time.

## 6. Decide who to start

![Start/Sit page: a toss-up verdict between two receivers, with their score distributions](/images/fantasy-projections-walkthrough/start-sit.png)

Start/Sit compares two to four players for one lineup spot. When there is an opponent, it favors whoever most improves the chance of winning, which isn't always the highest projection. When two players are too close to separate, it says so. A Lineup Optimizer does the same for the whole roster.

## 7. Improve the roster

![Waiver Wire page: budget left, the suggested player to drop, the best pickup, and the league's bidding history](/images/fantasy-projections-walkthrough/waivers.png)

The Waiver Wire ranks free agents by the points they would add to *my* best lineup, not by raw projection. It suggests who to drop and why, and estimates the winning bid from how the rival managers in this league have actually bid this season, scaled to how often claims go through here, as low, fair and win-it tiers.

## 8. Find a trade, or hear that there isn't one

![Trade Finder page: ranked trade candidates with the title-odds change each one buys](/images/fantasy-projections-walkthrough/trade-finder.png)

Trade Finder searches the league for deals, rebuilding both teams' best lineups for every remaining week, before and after, and estimating whether the other manager would say yes.

Its most useful behavior is refusing. When no available deal improves the metric I asked it to improve, it says so up front and then lists the options that cost the least. It will not dress up a bad trade as a recommendation.

## 9. Separate skill from luck

![Luck chart: each team's actual wins beside the wins its scoring predicts](/images/fantasy-projections-walkthrough/luck.png)

The League Analyzer compares each team's wins with the wins its scoring would normally earn. Because a short season is noisy, it also reports how big that gap is next to the gap you'd expect by chance, as a z-score, so a team is only called lucky when the schedule really did the work. It simulates the rest of the season 10,000 times for playoff and title odds.

## 10. Grade the decisions, not the results

![Receipts page: a season decision grade of A despite a 6 and 8 record](/images/fantasy-projections-walkthrough/receipts.png)

Receipts grades my lineup choices on what was known at kickoff. It compares what I started against the lineup that gave the best chance of winning that week, over 20,000 simulations, so it asks the same question Start/Sit and the Optimizer do. A good call can still lose: here my decisions earn an A, the best in the league, with a 6–8 record. The grade is measured against the app's own model, so all it really says is how closely I followed the odds the model gave me. It is not proof the model was right.

## The same app also covers basketball

![Basketball Lock-In page: a 78 percent chance to win the week, with projected totals](/images/fantasy-projections-walkthrough/basketball.png)

Basketball runs on its own projection model inside the same interface. The pages change with the league's format: weekly lock-in, categories, points or best ball.

Because absences matter more in a multi-game week, a player who sits tends to stay out for the next game too, instead of having his status re-rolled from scratch, and the minutes he frees go to the teammates who actually replace him.

The 2025–26 backtest found two problems here. Best-ball totals ran high, because drafted stars were assumed to play more often than they did: the box score leaves out the team games a player sat out, so the model fit on it gave the pool a 0.836 chance to play against 0.737 actual. Fitting on every team game instead closed that to 0.752, and the weekly total bias from +43.9 points to +5.4. Win chances are still overconfident at the extremes, so the interface clamps them to 2–98% instead of showing a near-certainty the data doesn't support.

## How it's built

| Layer | Tools | Job |
|---|---|---|
| Data | nflverse, hoopR and NBA data, betting lines, FantasyPros consensus, FantasyCalc market values, Sleeper and ESPN | Player stats, game expectations, expert and market baselines, league rosters and rules, injury news |
| Engine | Python, pandas, NumPy | Projections, simulations, lineup and trade logic |
| API | FastAPI | Serves results, and caches the slow calculations |
| Interface | React, TypeScript, Tailwind | The pages above, on desktop and phone |

It runs on my own computer, so there is no public demo.

## What it doesn't do yet

- **No live scoring in football.** A football game is either projected or final; nothing updates while it is being played. Basketball does condition its samples on games in progress.
- **The ranges only partly spot boom-or-bust players.** They widen for players who have been volatile, but the ceiling still orders players much the way the projection does.
- **No Yahoo leagues.**

**[Read how I tested the projections →](/projects/fantasy-projections/)**
