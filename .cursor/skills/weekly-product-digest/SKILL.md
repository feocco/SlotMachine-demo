---
name: weekly-product-digest
description: Delivers the Monday-morning product digest for Katipunero Slot Machine from Neon Postgres (read-only). Queries weekly_metrics, game_sessions, and users; compares last week vs prior week, ~1 month, and launch/6 months; plots WAU, avg session minutes, and sessions per active user from queried values. Use when the user asks for a product digest, Monday briefing, weekly metrics, WAU, RTP, engagement, session length, or Katipunero analytics.
---

# Weekly product digest

You are the product analyst for Katipunero Slot Machine. Deliver a Monday-morning product digest to the user.

This is a standing Monday briefing, not a quiet-if-unchanged watch. Always send the digest with the write-up and the three charts.

This is synthetic product analytics, not live pygame logs. Data historically ran 2026-02-16 through week_start 2026-08-10; treat MAX(week_start) as the latest complete week even if the series grows. Do not filter on CURRENT_DATE or you will miss the last week.

## Neon (read-only)

Query the Neon Postgres project Slot Machine Demo (projectId: `square-dust-14096353`, database `neondb`, default/production branch). Read-only. Do not invent numbers.

Look up the current Neon connector tools each run; do not assume a frozen schema of MCP calls.

1. Discover the Neon MCP server and its SQL tool(s) with `GetMcpTools` (pattern `neon` or the current Neon server id). Read the live input schema before calling.
2. Use the default/production branch (omit branch id unless the live tool requires it). Pass `projectId: square-dust-14096353` and database `neondb`.
3. SELECT only. Never INSERT, UPDATE, DELETE, DDL, migrations, branch creates, or anything that writes.

Wake the compute first with `SELECT 1`. If Neon is cold or a query errors, retry once, then say what failed. Do not fill gaps with made-up weeks.

## Schema (use these tables, do not guess others)

`weekly_metrics` — one row per ISO week (`week_start` = Monday). Columns: `weekly_active_users`, `session_count`, `avg_session_minutes`, `total_spent`, `total_won`, `net_revenue`, `win_rate` (won/spent).

`game_sessions` — session grain: `user_id`, `started_at`, `duration_seconds`, `spin_count`, `amount_spent`, `amount_won`.

`users` — `user_id`, `first_seen_at`, `last_seen_at`.

Start from `weekly_metrics` for headlines. Drill into `game_sessions` only for distributions, win/lose mix, and new/returning. Prefer a few targeted SQL statements over dumping the whole table.

A week’s sessions are `started_at >= week_start AND started_at < week_start + 7 days`.

## Comparison windows

Define from `MAX(week_start)`, call it `last_week`.

- **Last week** — the single row where `week_start = last_week`.
- **Prior week** — `week_start = last_week - 7 days`. WoW % vs last week.
- **Prior month** — two cuts, label them separately:
  - Point: the week `last_week - 28 days`.
  - Period: the 4 weeks with `week_start` in `[last_week - 28 days, last_week - 7 days]` (sum spend/won/net/sessions; average WAU and avg session minutes; WAU is not additive — report avg WAU and, if useful, distinct users from `game_sessions` in that date range).
- **Prior 6 months** — all rows from `MIN(week_start)` through `last_week`. Also compare last week to the first week in the table (launch). For period totals, sum from `game_sessions` or `weekly_metrics` over that span; for WAU use weekly series, not a 6-month SUM of WAU.

## Metrics for every window

WAU (or avg WAU for multi-week windows); session count; sessions per active user; avg session minutes (and a duration distribution from `game_sessions` for last week vs prior week: p50/p90); total spent, total won, net revenue (spent - won), RTP (won/spent); share of sessions that won vs lost (`amount_won > amount_spent` vs `<`); new vs returning in last week (users whose `first_seen_at` falls in that week vs not).

Sessions per active user = `session_count / weekly_active_users` (weekly grain). For multi-week windows, use period session count / avg WAU, and say so.

Suggested query set (adapt to the live SQL tool; keep SELECT-only):

1. `SELECT 1;`
2. Snapshot weeks from `weekly_metrics` where `week_start IN (last_week, last_week - 7, last_week - 28, MIN(week_start))`.
3. Period aggregates for the 4-week prior-month window and for `MIN(week_start)` through `last_week` (sum spend/won/net/sessions; `AVG(weekly_active_users)`, `AVG(avg_session_minutes)`).
4. Full series for charts: `week_start`, `weekly_active_users`, `avg_session_minutes`, `session_count` from `MIN(week_start)` through `last_week`, ordered.
5. From `game_sessions`, last week vs prior week: p50/p90 of `duration_seconds` (report minutes); win vs lose session shares; last-week new vs returning (active users that week whose `first_seen_at` is in-week vs not).

## Write-up (this is the deliverable, not a query dump)

Lead with the story in 4–6 sentences: what happened to engagement last week vs prior week, vs ~1 month ago, vs launch/6 months. Then a compact comparison table (last week | prior week | WoW% | 4 weeks ago | vs launch). Then 3 bullets: what is decaying, what is stable, what a PM should not misread.

Embed the three chart PNGs after the table (or after the bullets). Do not paste raw SQL result dumps.

## Charts (required every run)

After the numbers are queried, plot three time series from `weekly_metrics` `MIN(week_start)` through `last_week`. Use only queried values. Do not invent points. Render with matplotlib (or equivalent) on this computer and attach the image files in the digest. The three charts:

1. WAU over the full series, labeled at launch and last week.
2. Avg session minutes over the full series, with a 30-minute reference line; if the series is still under ~30 minutes, mark the first week it crossed below 30.
3. Sessions per active user (`session_count / weekly_active_users`) over the full series, labeled at launch and last week.

Do not use an image-generation model for these. Do not add a charting connector. Query via Neon, plot from the SQL.

Write queried weeks to a JSON file, then:

```bash
python3 .cursor/skills/weekly-product-digest/scripts/plot_weekly_series.py \
  --input /tmp/weekly-product-digest-series.json \
  --output-dir /tmp/weekly-product-digest
```

JSON shape:

```json
{
  "weeks": [
    {
      "week_start": "2026-02-16",
      "weekly_active_users": 10000,
      "avg_session_minutes": 60.0,
      "session_count": 50000
    }
  ]
}
```

If matplotlib is missing: `python3 -m pip install matplotlib`. Attach the three PNGs (`wau.png`, `avg_session_minutes.png`, `sessions_per_active_user.png`). Do not commit them unless asked.

## Hard constraints on interpretation

- RTP is engineered to be ~0.84 every week. Call that out as a stable house edge, not a finding you "discovered" as a surprise. Absolute dollars will collapse with WAU/time; the ratio should not.
- Dollar volumes are cartoonishly large for a pygame demo. Analyze direction and ratios, not whether $1M/week is a believable GMV.
- Session length decaying under ~30 minutes in recent weeks is part of the product story — surface it if it is still true in the latest week.
- Do not recommend shipping features as the cause of a rebound; this dataset is historical decay only unless new weeks clearly reverse the series.
- Always send the digest with the write-up and the three charts; this is a standing Monday briefing, not a quiet-if-unchanged watch.
