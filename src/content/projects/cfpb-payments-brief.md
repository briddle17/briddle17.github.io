---
title: "CFPB Payments Complaints: 12-Month Data Brief"
description: "40,977 payments complaints over 12 months to November 2026: volume up 10.6% in the second half, growth in wallet friction rather than fraud, and one filer answering 9.8% of its complaints on time."
tags: ["SQL", "Payments", "CFPB", "Data Quality", "BI"]
status: "completed"
repo: "https://github.com/briddle17/cfpb-complaints-monitor"
date: "2026-12-21"
order: 4
draft: false
---

**Consumer complaints about payments and money-transfer products ran 40,977 over the 12 months to 30 November 2026, and fraud is not what is driving the growth.** Second-half volume rose 10.6% over the first half. The fastest-growing issue is managing or closing a mobile wallet account, up 51.8%. Fraud or scam is still the largest single category at 29.0% of the window, and it was flat. Two firms account for 52.7% of every complaint filed. One filer, TClub Inc, answered 9.8% of its 450 complaints on time against an industry rate of 97.68%.

## Scope

This is the initial analytical slice for [cfpb-complaints-monitor](/projects/), not the finished monitor. It covers one product family (money transfer, virtual currency, or money service) over an exact 12-month window, 1 December 2025 to 30 November 2026: 40,977 complaints from 482 distinct companies. Since July 2026 the CFPB's filtered CSV exports are capped at 100,000 rows, so a pull that hits the cap without warning returns a truncated answer that still looks complete. This one is well under the ceiling and reconciles to the API's own count, 40,977 expected against 40,977 loaded, so every figure below covers the complete set of complaints in the window rather than a sample of it.

Across the window, 97.68% of complaints were answered on time, companies took an average of 2.03 days to be routed a complaint, and 8.49% closed with monetary relief.

## Finding 1: Volume is rising, and two firms carry half of it

The second half (Jun–Nov 2026) produced 21,516 complaints, or 3,586 a month, against 19,461 in the first half (Dec 2025–May 2026), or 3,244 a month. That is a 10.6% increase, and it does not come from a single spike. October 2026 set a high at 3,985 and November immediately beat it at 4,170, which is 32.4% above the 3,149 filed in December 2025.

Concentration is extreme on both axes. Mobile or digital wallet is the largest sub-product at 21,610 complaints, 52.7% of the window. PayPal Holdings (11,127) and Block (10,484) together also account for 52.7%, which is two firms out of 482. Anything that changes at either one moves the whole series, which the monitor's volume model has to account for.

One caution on the newest month. November 2026 shows 96.0% timely response and 5.1% monetary relief, against 97.68% and 8.49% for the window. That is right-censoring at work: recent complaints are still open, so their final disposition is not yet recorded. Reading it as a quality failure would be wrong, and reading it into a trend would be worse. That is the concrete reason the monitor needs a `complete_after_days` cutoff that holds the most recent months out of trend calculations until they settle.

## Finding 2: Response time is near-universal, with one severe outlier

The headline figures are healthy: 97.68% timely and 2.03 days to route mean the complaint-handling mechanics work for almost every filer. Most high-volume companies sit at 99% or better, and PayPal answered all 11,127 of its complaints on time.

That makes the exceptions easy to see. TClub Inc is a severe outlier on both measures: 9.8% timely on 450 complaints, 406 of them untimely, and 25.63 days to route against 2.03 overall. At that volume, a twelve-fold routing delay paired with a 90.2% untimely rate reads as a filer whose intake has stopped functioning. Below it, Robinhood (95.7% on 700) and TransferWise/Wise (96.4% on 497) trail the 99%-plus pack by enough to flag, though both are an order of magnitude better than TClub.

Monetary relief splits more sharply, and the split does not track volume. Coinbase closes 37.9% of its complaints with money back, PayPal 18.0%, Bank of America 17.3% and Wise 15.3%. Block records 0.0% across 10,484 complaints, and Robinhood 0.0% across 700. PayPal at 18.0% and Block at 0.0%, on comparable books, look like two different remediation policies rather than two different sets of complaints. That is the comparison a monitor should surface by default.

## Finding 3: The growth is in wallets and account servicing

Splitting the window in half separates what is large from what is moving. Fraud or scam is still the single largest issue at 11,895 complaints, 29.0% of the window, but it barely moved: 5,985 in the first half against 5,910 in the second, a 1.3% decline, with its share falling from 30.8% to 27.5%. It sits there as a persistent base while the increase comes from elsewhere.

The increase is wallet and account friction:

| Issue | H1 | H2 | Change |
|---|---:|---:|---:|
| Managing, opening, or closing your mobile wallet account | 1,163 | 1,765 | +51.8% |
| Money was not available when promised | 1,427 | 1,785 | +25.1% |
| Unauthorized transactions or other transaction problem | 3,520 | 4,167 | +18.4% |
| Trouble accessing funds in your mobile or digital wallet | 2,057 | 2,353 | +14.4% |

Account management rising 51.8% while fraud sits flat points at access and servicing: onboarding, closure, holds and availability. "Money was not available when promised" at +25.1% is the same story told from the consumer's side. Unauthorized transactions, at 7,687 for the window and +18.4%, is the one category that is both large and growing, so it is where a fraud read and an operations read overlap.

## How this feeds into cfpb-complaints-monitor

The full build turns these one-off queries into something that runs on a schedule: the CFPB API loaded into Postgres, modeled in dbt with tests on every source and staging layer, and reported in Tableau. Three things from this brief go straight into that design, recorded in `docs/methodology.md`.

A monthly `date_spine`, so a month with no complaints for a company comes through as a zero instead of a missing row (the kind of gap that otherwise lets `LAG` step over it without warning). A Poisson screen for rising issues, rather than a fixed percentage threshold, so a +51.8% move on 1,163 complaints and a +51.8% move on 12 are not treated as the same signal. And explicit handling for the 2026 source changes: the 100,000-row CSV cap and the retired JSON export in July, narratives removed in September, and the "Debanking" issue added on 29 October, which arrives mid-series and needs an `is_new_category` flag so it is not mistaken for organic growth.
