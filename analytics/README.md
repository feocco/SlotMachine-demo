# Slot machine analytics demo (Neon Free)

Synthetic week-on-week product analytics for the Katipunero Slot Machine demo.
The pygame client does **not** write here — this is a throwaway public Postgres
dataset so a PM (via Grok) can ask about WAU, session length, and spend vs win.

## Why Neon Free

- Public hostname by default (no IP allowlist on Free — good for a Grok bot).
- Username + password in a normal connection string.
- Enough free storage/compute for ~100k session rows.
- Delete the project when the demo is over.

## One-time Neon setup

1. Sign up at [console.neon.tech](https://console.neon.tech).
2. Create project `slotmachine-analytics` (region e.g. `aws-us-west-2`).
3. Open **Connect** and copy the **direct** (non-pooled) connection string:

   ```text
   postgresql://USER:PASSWORD@ep-xxx.REGION.aws.neon.tech/neondb?sslmode=require
   ```

   Use the direct host for `psql` / seed / MCP. The `-pooler` host is
   transaction-mode and can break tools.

4. Seed as the owner/writer role (never commit this URL):

   ```bash
   export DATABASE_URL='postgresql://...'   # owner/writer
   pip install 'psycopg[binary]'            # or: uv run --with 'psycopg[binary]' ...
   python3 analytics/seed.py
   ```

   Dry-run (no DB write):

   ```bash
   python3 analytics/seed.py --dry-run
   ```

5. Create a **read-only** role for the bot (SQL Editor in Neon):

   ```sql
   CREATE ROLE demo_reader LOGIN PASSWORD '<demo-password>';
   GRANT CONNECT ON DATABASE neondb TO demo_reader;
   GRANT USAGE ON SCHEMA public TO demo_reader;
   GRANT SELECT ON ALL TABLES IN SCHEMA public TO demo_reader;
   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO demo_reader;
   ```

6. Hand Grok only the `demo_reader` URL. After the demo: reset the password or
   delete the project.

**Demo-day gotcha:** Free Neon suspends after 5 minutes idle (cannot be
disabled). Cold start is usually under a second — run `SELECT 1` right before
the PM scene so the first Grok query is not the wake-up.

## Point Grok at the database

Two options; both work. Prefer 1 for a live demo.

1. **Paste the read-only connection string into the chat** and tell Grok to
   query with `psql` or a short Python `psycopg` one-liner. Fastest, no Cursor
   config.
2. **Cursor MCP**
   - Neon remote MCP: `https://mcp.neon.tech/mcp` (`run_sql` after OAuth).
     Account-scoped (API key / OAuth), not “here is a connection string.”
   - Generic Postgres MCP (`@modelcontextprotocol/server-postgres`) if you want
     MCP with only a connection string and no Neon account on the demo machine.

Never commit connection strings into this repo. A public GitHub copy of demo
creds is how this stops being a joke.

## Schema

| Table | Purpose |
| --- | --- |
| `users` | Stable player ids (`first_seen_at`, `last_seen_at`) |
| `game_sessions` | One row per play session (duration, spins, spent, won) |
| `weekly_metrics` | Pre-aggregated WoW rollup for instant PM answers |

Defined in [`schema.sql`](schema.sql). Seed applies it automatically.

## Decay curve (26 weeks)

Anchor **today = 2026-08-19**. Launch week start = **2026-02-16**.

| Signal | Launch (week 0) | Today (week 25) |
| --- | --- | --- |
| WAU | ~10,000 | ~250 |
| Avg session | ~60 min | ~22 min (under 30 in the last weeks) |
| RTP (won/spent) | ~0.84 | ~0.84 (house always prints money) |

Absolute spend/win decay with usage; the **ratio stays flat**.

## Useful starter queries

```sql
-- Week-on-week WAU + WoW % change
SELECT
  week_start,
  weekly_active_users,
  ROUND(
    100.0 * (weekly_active_users - LAG(weekly_active_users) OVER (ORDER BY week_start))
    / NULLIF(LAG(weekly_active_users) OVER (ORDER BY week_start), 0),
    1
  ) AS wow_pct
FROM weekly_metrics
ORDER BY week_start;

-- Session length trend
SELECT week_start, avg_session_minutes
FROM weekly_metrics
ORDER BY week_start;

-- Spent vs won (stable ratio, decaying absolute $)
SELECT
  week_start,
  total_spent,
  total_won,
  net_revenue,
  win_rate
FROM weekly_metrics
ORDER BY week_start;

-- Share of sessions that won money
SELECT
  COUNT(*) FILTER (WHERE amount_won > amount_spent)::float / COUNT(*) AS win_session_share,
  COUNT(*) FILTER (WHERE amount_won < amount_spent)::float / COUNT(*) AS lose_session_share
FROM game_sessions;
```

## After the software factory

This seed is historical decay through today only. Shipping a new game feature
will not change these numbers by itself. For a “usage recovered” beat, extend
`seed.py` with a recovery phase that appends future weeks (out of scope here).
