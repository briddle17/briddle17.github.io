---
title: "T-SQL to Postgres: A Payments & BI Field Guide"
description: "The four dialect differences that change your answer without throwing an error when payments and BI queries move from SQL Server to Postgres."
tags: ["SQL", "PostgreSQL", "T-SQL", "Payments", "Reconciliation"]
status: "completed"
repo: "https://github.com/briddle17/sql-prep"
date: "2026-12-21"
draft: false
order: 3
categories: ["SQL & BI", "Payments & Risk"]
claim:
  heading: "Documented the T-SQL to Postgres differences that change your results without an error"
  body:
    - "A field guide for payments and BI analytics, written while moving my own queries off SQL Server habits: window frames, date arithmetic, safe casting, and reconciliation NULLs. Each entry pairs the T-SQL form with the Postgres one and names the wrong answer it produces."
    - "The four areas it covers all go wrong without throwing an error: ROWS instead of RANGE turning a 7-day rate into a ten-day one when a day has no activity, LAG stepping over a missing month without a generate_series spine, integer division truncating a chargeback rate to zero, and an inequality test dropping every row where one side of a reconciliation is missing."
executiveSummary:
  bottomLine: "Most of the T-SQL-to-Postgres differences worth knowing do not throw an error. They return a plausible number that is wrong, which means a migrated payments or BI query can pass review and still report the wrong chargeback rate. These are the four places I actually got a wrong number back instead of an error message."
  findings:
    - "**`ROWS` counts rows, `RANGE` counts time.** `ROWS BETWEEN 6 PRECEDING` reaches back 8, 9 or 10 calendar days the moment a day has no activity, so a trailing 7-day chargeback rate quietly spans a week and a half; `LAG` has the same gap problem with none of the warning signs."
    - "**`date_trunc` returns a timestamp, not a date.** Leave the `::date` off and a later join against a real `date` column either fails or, worse, succeeds against a differently-typed spine; `EXTRACT(HOUR ...)` resolves against the session time zone, so the same fraud rule fires differently in two sessions."
    - "**There is no `TRY_CAST`, and integer division truncates silently.** A bare `::numeric` on a dirty column aborts the entire query on the first bad row, and `disputed / total` returns 0 rather than a rate unless the numerator is cast and the denominator wrapped in `NULLIF(..., 0)`."
    - "**NULL semantics reverse the sort and drop reconciliation breaks.** Postgres sorts NULLs first on `DESC`, so every missing-side break floats above your largest real variance, and `l.amount <> s.amount` returns NULL instead of true whenever one side is missing, silently emptying the mismatch bucket."
  scope: "Drawn from a set of payments-shaped SQL drills (chargeback rates, velocity rules, MoM growth, reconciliation breaks) written while moving my own queries off SQL Server habits, each with the trap it surfaces recorded next to the solution."
---

**Most of the T-SQL-to-Postgres differences worth knowing don't throw an error. They return a plausible number that is wrong.** This is the short list I built while moving my own payments and BI queries off SQL Server habits, covering the four areas where the two dialects disagree about what a query returns.

## Quick reference: four silent failure modes

| T-SQL habit | Silent wrong result in Postgres | Safe Postgres form |
|---|---|---|
| `ROWS BETWEEN 6 PRECEDING` for a trailing 7 days | On a gappy series the frame spans 8-10 calendar days, so a "7-day rate" covers a week and a half | `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` |
| `LAG(x) OVER (ORDER BY month)` for MoM growth | A month with no rows is skipped, so July's "prior month" is May and the growth percentage is wrong | `generate_series(...)` spine, `LEFT JOIN`, `COALESCE` to 0, *then* window |
| `date_trunc('month', d)` left uncast | Returns a timestamp, so a later `USING (payment_month)` join fails or matches a differently-typed spine | `date_trunc('month', d)::date` |
| `disputed / total` for a rate | Integer division truncates to 0 with no error; a zero denominator aborts the query | `round(100.0 * disputed / NULLIF(total, 0), 3)` |
| `l.amount <> s.amount` to find breaks | Returns NULL, not true, when either side is missing, so those rows vanish from the mismatch bucket | `l.ledger_amount IS DISTINCT FROM s.settled_amount` |
| `ORDER BY abs(variance) DESC` on an exception list | Postgres sorts NULLs *first* descending, so missing-side breaks sit above your largest real break | `ORDER BY abs(variance) DESC NULLS LAST` |

## 1. Window frames: `ROWS` counts rows, `RANGE` counts time

**The wrong answer:** a trailing 7-day chargeback rate that actually covers ten days, reported without complaint.

A trailing 7-day chargeback rate and a 60-minute velocity rule are the same shape: count the events inside a trailing span, per entity. T-SQL people reach for `ROWS BETWEEN 6 PRECEDING`. That counts six preceding **rows** of the result set, not six days.

```sql
-- wrong: six rows back, however far back in time that lands
sum(disputes) OVER (ORDER BY activity_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)

-- right: anchored to the calendar
sum(disputes) OVER (ORDER BY activity_date
                    RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW)
```

With a complete daily spine both produce the same numbers. The moment one day has no activity, `ROWS` reaches back 8, 9, 10 calendar days to find its six rows, and your "7-day rate" spans a week and a half. For a vendor paid once a week, a 5-row velocity window spans a month and fires constantly.

Two constraints come with `RANGE` and an interval offset. The `ORDER BY` must be a single date or timestamp column, so you cannot add `payment_id` as a tiebreaker. And the frame includes the current row, so "7 days" is written as `'6 days' PRECEDING`.

`LAG` has the same gap problem with none of the warning signs. If June has no settled payments, July's prior month is May and the growth percentage is wrong with nothing to tell you. Postgres gives you the fix that SQL Server needs a numbers table or recursive CTE for:

```sql
SELECT generate_series(DATE '2026-01-01', DATE '2026-12-01', INTERVAL '1 month')::date
```

Build the spine, `LEFT JOIN` the aggregate onto it, `COALESCE` to 0, *then* window.

## 2. Date math: the `DATEADD` equivalents, and what `date_trunc` returns

**The wrong answer:** an overnight-activity fraud rule that returns different alerts for the same data in two different sessions.

```sql
-- T-SQL                          -- Postgres
DATEADD(day, 7, d)                d + INTERVAL '7 days'
DATEDIFF(day, a, b)               b - a            -- dates only; timestamps give an interval
DATEDIFF(minute, a, b)            EXTRACT(EPOCH FROM b - a) / 60
EOMONTH(d)                        (date_trunc('month', d) + INTERVAL '1 month - 1 day')::date
GETUTCDATE()                      now() AT TIME ZONE 'UTC'
```

`date_trunc('month', d)` returns a **timestamp**, not a date. Leave the `::date` off and a later `USING (payment_month)` join against a real `date` column fails or, worse, succeeds against a differently-typed spine. Cast at the point of truncation and keep the whole pipeline date-typed.

`AT TIME ZONE 'UTC'` matters more than it looks. `EXTRACT(HOUR FROM some_timestamptz)` resolves against the session `TimeZone`, so an overnight-activity fraud rule returns different alerts for the same data in two different sessions. Pin the zone explicitly, and in production, ask whose business hours you are actually measuring.

## 3. Casting and division

**The wrong answer:** a chargeback rate of 0, or a whole report that aborts on one bad row in a source column.

There is no `TRY_CAST`. The closest honest equivalent is a guard:

```sql
CASE WHEN raw_amount ~ '^-?\d+(\.\d+)?$' THEN raw_amount::numeric END
```

Anything else, including a bare `::numeric` on a dirty source column, aborts the whole query on the first bad row. Wrap it in a small `safe_numeric()` function if you're doing it more than twice.

Integer division truncates without complaint in both dialects, which makes every rate, share, and percentage a place to get a wrong answer with no error:

```sql
SELECT disputed / total;                                   -- 0
SELECT round(100.0 * disputed / NULLIF(total, 0), 3);      -- what you meant
```

Cast the numerator, and wrap the denominator in `NULLIF(..., 0)` every time. A quiet week really can have a zero denominator, and in Postgres that kills the whole query instead of spoiling one row.

## 4. NULLs and reconciliation

**The wrong answer:** an exception list topped by the breaks you care least about, with the real mismatches missing from it entirely.

Ledger-versus-settlement reconciliation is where Postgres's NULL semantics earn their keep, and where T-SQL defaults bite hardest.

**Sort order is reversed.** T-SQL sorts NULLs first ascending; Postgres sorts them last ascending and **first descending**. Order an exception list by `abs(variance) DESC` and every missing-side break, where the variance is NULL, sorts above your largest real break. `DESC NULLS LAST` is doing real work.

**`<>` behaves differently once NULLs are in play.** `l.amount <> s.amount` returns NULL rather than true whenever either side is missing, so those rows drop out of your mismatch bucket entirely. Postgres has a real null-safe comparison:

```sql
WHERE l.ledger_amount IS DISTINCT FROM s.settled_amount
```

**Pre-aggregate before the `FULL OUTER JOIN`.** If a payment has two ledger lines, joining raw tables fans out and the variance is computed against a duplicated amount. Collapse each side to one row per key first, every time, including when you're sure the key is unique.

**Classify on keys, not amounts.** After a full outer join both sides' keys can be NULL, on different rows, so `COALESCE(l.payment_id, s.payment_id)` is mandatory and the per-side keys have to survive into the classifying `CASE`. A legitimate 0.00 or NULL amount on a present row is still a present row:

```sql
CASE WHEN settled_key IS NULL THEN 'MISSING_SETTLEMENT'
     WHEN ledger_key  IS NULL THEN 'MISSING_LEDGER'
     ELSE 'AMOUNT_MISMATCH' END
```

`FULL JOIN ... USING (payment_id)` merges the key so it's never NULL, which removes that trap. It also removes your ability to tell which side was missing, which is the whole point of the exercise here, so it's the wrong tool for this job.

Finally, the free upgrade: `SUM(amt) FILTER (WHERE cond)` replaces `SUM(CASE WHEN cond THEN amt END)` and works on any aggregate, including `count(*) FILTER (WHERE status = 'disputed')`. It gets you the same result with a lot less to read.

## Where this came from, and the repo

A set of payments-shaped SQL drills I wrote for myself — chargeback rates, velocity rules, MoM growth, reconciliation breaks — each with the trap it's designed to surface written down next to the solution. The four areas above are the ones where I got a wrong number back instead of an error message.

The full cheat sheet covers more than these: row limiting, `DISTINCT ON`, `LATERAL` in place of `APPLY`, and identifier case folding. It lives in the [sql-prep repository](https://github.com/briddle17/sql-prep), alongside the drills themselves and the solution for each one.
