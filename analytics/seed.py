#!/usr/bin/env python3
"""Seed Neon (or any Postgres) with 26 weeks of decaying slot-machine analytics.

Requires DATABASE_URL (owner/writer role, not demo_reader).

  export DATABASE_URL='postgresql://...'
  python3 analytics/seed.py

Idempotent: truncates users / game_sessions / weekly_metrics then reseeds.
"""

from __future__ import annotations

import argparse
import io
import math
import os
import random
import sys
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

# ---------------------------------------------------------------------------
# Tunables (aligned with the demo narrative)
# ---------------------------------------------------------------------------

LAUNCH_WEEK_START = date(2026, 2, 16)  # Monday, ~26 weeks before 2026-08-19
NUM_WEEKS = 26
TODAY = date(2026, 8, 19)

WAU_LAUNCH = 10_000
WAU_TODAY = 250
SESSION_MINUTES_LAUNCH = 60.0
SESSION_MINUTES_TODAY = 22.0
TARGET_RTP = 0.84  # players keep ~84% of spend; house edge ~16%

USER_POOL_SIZE = 20_000
SEED = 42

BET_VALUES = (10, 20, 50, 100)
BET_WEIGHTS = (0.45, 0.35, 0.15, 0.05)
SECONDS_PER_SPIN = 8.0

SCHEMA_PATH = Path(__file__).resolve().parent / "schema.sql"


@dataclass(frozen=True)
class WeekPlan:
    week_index: int
    week_start: date
    target_wau: int
    target_avg_minutes: float


@dataclass
class SessionRow:
    user_id: int
    started_at: datetime
    duration_seconds: int
    spin_count: int
    amount_spent: float
    amount_won: float


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--database-url",
        default=os.environ.get("DATABASE_URL"),
        help="Postgres URL (default: $DATABASE_URL)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Generate data and print weekly summary without writing to Postgres",
    )
    parser.add_argument(
        "--seed",
        type=int,
        default=SEED,
        help=f"RNG seed (default: {SEED})",
    )
    return parser.parse_args()


def require_psycopg():
    try:
        import psycopg
        from psycopg import sql
    except ImportError:
        print(
            "psycopg is required. Install with:\n"
            "  pip install 'psycopg[binary]'\n"
            "or:\n"
            "  uv run --with 'psycopg[binary]' python analytics/seed.py",
            file=sys.stderr,
        )
        raise SystemExit(1) from None
    return psycopg, sql


def exponential_decay(start: float, end: float, t: int, n: int) -> float:
    """Interpolate start -> end over n steps with constant multiplicative ratio."""
    if n <= 0:
        return start
    ratio = (end / start) ** (t / n)
    return start * ratio


def build_week_plans(rng: random.Random) -> list[WeekPlan]:
    last_index = NUM_WEEKS - 1
    plans: list[WeekPlan] = []
    for t in range(NUM_WEEKS):
        week_start = LAUNCH_WEEK_START + timedelta(weeks=t)
        base_wau = exponential_decay(WAU_LAUNCH, WAU_TODAY, t, last_index)
        noise = rng.uniform(-0.03, 0.03)
        wau = max(50, int(round(base_wau * (1.0 + noise))))

        base_minutes = exponential_decay(
            SESSION_MINUTES_LAUNCH, SESSION_MINUTES_TODAY, t, last_index
        )
        minute_noise = rng.uniform(-0.04, 0.04)
        minutes = max(12.0, base_minutes * (1.0 + minute_noise))
        # Keep the last few weeks clearly under 30 minutes for the demo beat.
        if t >= NUM_WEEKS - 4:
            minutes = min(minutes, 29.0)

        plans.append(
            WeekPlan(
                week_index=t,
                week_start=week_start,
                target_wau=wau,
                target_avg_minutes=round(minutes, 2),
            )
        )
    return plans


def sessions_per_active_user(week_index: int, rng: random.Random) -> int:
    # More sessions per user at launch; taper toward 1 later.
    if week_index < 4:
        return rng.choices([1, 2, 3], weights=[0.35, 0.40, 0.25])[0]
    if week_index < 12:
        return rng.choices([1, 2, 3], weights=[0.55, 0.35, 0.10])[0]
    return rng.choices([1, 2], weights=[0.80, 0.20])[0]


def random_session_start(week_start: date, rng: random.Random) -> datetime:
    day_offset = rng.randint(0, 6)
    hour = rng.randint(8, 23)
    minute = rng.randint(0, 59)
    second = rng.randint(0, 59)
    local = datetime(
        week_start.year,
        week_start.month,
        week_start.day,
        hour,
        minute,
        second,
        tzinfo=timezone.utc,
    ) + timedelta(days=day_offset)
    # Cap so we never invent sessions after "today".
    end_of_today = datetime(
        TODAY.year, TODAY.month, TODAY.day, 23, 59, 59, tzinfo=timezone.utc
    )
    return min(local, end_of_today)


def generate_raw_session(
    user_id: int,
    week: WeekPlan,
    rng: random.Random,
) -> SessionRow:
    mean_seconds = week.target_avg_minutes * 60.0
    sigma = mean_seconds * 0.20
    duration = int(round(rng.gauss(mean_seconds, sigma)))
    duration = max(180, min(duration, int(mean_seconds * 2.5)))

    spin_count = max(1, int(round(duration / SECONDS_PER_SPIN)))
    bet = rng.choices(BET_VALUES, weights=BET_WEIGHTS, k=1)[0]
    amount_spent = float(spin_count * bet)

    # Placeholder win; week totals are renormalized to TARGET_RTP below.
    # Most sessions lose; a fat tail of wins keeps it looking like slots.
    roll = rng.random()
    if roll < 0.55:
        amount_won = amount_spent * rng.uniform(0.0, 0.55)
    elif roll < 0.82:
        amount_won = amount_spent * rng.uniform(0.55, 1.05)
    elif roll < 0.96:
        amount_won = amount_spent * rng.uniform(1.05, 2.5)
    else:
        amount_won = amount_spent * rng.uniform(2.5, 8.0)

    return SessionRow(
        user_id=user_id,
        started_at=random_session_start(week.week_start, rng),
        duration_seconds=duration,
        spin_count=spin_count,
        amount_spent=round(amount_spent, 2),
        amount_won=round(amount_won, 2),
    )


def renormalize_week_wins(sessions: list[SessionRow], rng: random.Random) -> None:
    """Force week-level RTP to TARGET_RTP while keeping relative win shape."""
    total_spent = sum(s.amount_spent for s in sessions)
    if total_spent <= 0 or not sessions:
        return
    target_won = total_spent * TARGET_RTP
    current_won = sum(s.amount_won for s in sessions)
    if current_won <= 0:
        # Degenerate: dump wins onto a few sessions.
        for s in sessions:
            s.amount_won = 0.0
        lucky = rng.sample(sessions, k=min(5, len(sessions)))
        share = target_won / len(lucky)
        for s in lucky:
            s.amount_won = round(share, 2)
        return

    scale = target_won / current_won
    for s in sessions:
        s.amount_won = round(s.amount_won * scale, 2)

    # Fix residual cents on the largest winner so totals match exactly.
    adjusted = sum(s.amount_won for s in sessions)
    residual = round(target_won - adjusted, 2)
    if residual != 0:
        biggest = max(sessions, key=lambda s: s.amount_won)
        biggest.amount_won = round(max(0.0, biggest.amount_won + residual), 2)


def pick_active_users(
    week: WeekPlan,
    first_seen: dict[int, datetime],
    last_seen: dict[int, datetime],
    rng: random.Random,
) -> list[int]:
    """Prefer returning users; inject a small trickle of brand-new users."""
    existing = list(first_seen.keys())
    target = week.target_wau

    # Early weeks: mostly new. Later weeks: mostly returning with light acquisition.
    if week.week_index == 0:
        new_share = 1.0
    elif week.week_index < 4:
        new_share = 0.35
    else:
        new_share = 0.08

    n_new = min(int(round(target * new_share)), USER_POOL_SIZE - len(existing))
    n_returning = target - n_new

    chosen: list[int] = []
    if existing and n_returning > 0:
        # Weight toward recently active users so churn feels gradual.
        weights = []
        for uid in existing:
            days = max(1, (week.week_start - last_seen[uid].date()).days)
            weights.append(1.0 / math.sqrt(days))
        if n_returning >= len(existing):
            chosen.extend(existing)
            n_returning = 0
        else:
            chosen.extend(rng.choices(existing, weights=weights, k=n_returning))
            # choices can duplicate; unique while preserving count via refill.
            unique = list(dict.fromkeys(chosen))
            while len(unique) < n_returning:
                extra = rng.choices(existing, weights=weights, k=n_returning - len(unique))
                for uid in extra:
                    if uid not in unique:
                        unique.append(uid)
                    if len(unique) >= n_returning:
                        break
            chosen = unique[:n_returning]

    next_id = (max(existing) + 1) if existing else 1
    for _ in range(n_new):
        if next_id > USER_POOL_SIZE:
            break
        chosen.append(next_id)
        next_id += 1

    # If we still need seats (pool exhausted / uniqueness), fill from existing.
    while len(chosen) < target and existing:
        filler = [u for u in existing if u not in chosen]
        if not filler:
            break
        chosen.append(rng.choice(filler))

    return chosen[:target]


def generate_dataset(
    rng: random.Random,
) -> tuple[dict[int, datetime], dict[int, datetime], list[SessionRow], list[dict]]:
    plans = build_week_plans(rng)
    first_seen: dict[int, datetime] = {}
    last_seen: dict[int, datetime] = {}
    all_sessions: list[SessionRow] = []
    weekly_rows: list[dict] = []

    for week in plans:
        active = pick_active_users(week, first_seen, last_seen, rng)
        week_sessions: list[SessionRow] = []

        for user_id in active:
            n_sessions = sessions_per_active_user(week.week_index, rng)
            for _ in range(n_sessions):
                session = generate_raw_session(user_id, week, rng)
                week_sessions.append(session)
                if user_id not in first_seen or session.started_at < first_seen[user_id]:
                    first_seen[user_id] = session.started_at
                if user_id not in last_seen or session.started_at > last_seen[user_id]:
                    last_seen[user_id] = session.started_at

        renormalize_week_wins(week_sessions, rng)
        all_sessions.extend(week_sessions)

        total_spent = sum(s.amount_spent for s in week_sessions)
        total_won = sum(s.amount_won for s in week_sessions)
        avg_minutes = (
            sum(s.duration_seconds for s in week_sessions) / len(week_sessions) / 60.0
            if week_sessions
            else 0.0
        )
        win_rate = (total_won / total_spent) if total_spent else 0.0

        weekly_rows.append(
            {
                "week_start": week.week_start,
                "weekly_active_users": len(set(active)),
                "session_count": len(week_sessions),
                "avg_session_minutes": round(avg_minutes, 2),
                "total_spent": round(total_spent, 2),
                "total_won": round(total_won, 2),
                "net_revenue": round(total_spent - total_won, 2),
                "win_rate": round(win_rate, 4),
            }
        )

    return first_seen, last_seen, all_sessions, weekly_rows


def print_summary(weekly_rows: list[dict], session_count: int, user_count: int) -> None:
    print(f"users={user_count}  sessions={session_count}  weeks={len(weekly_rows)}")
    print(
        f"{'week_start':<12} {'wau':>6} {'sessions':>9} {'avg_min':>8} "
        f"{'spent':>12} {'won':>12} {'net':>12} {'rtp':>6}"
    )
    for row in weekly_rows:
        print(
            f"{row['week_start'].isoformat():<12} "
            f"{row['weekly_active_users']:>6} "
            f"{row['session_count']:>9} "
            f"{row['avg_session_minutes']:>8.2f} "
            f"{row['total_spent']:>12,.2f} "
            f"{row['total_won']:>12,.2f} "
            f"{row['net_revenue']:>12,.2f} "
            f"{row['win_rate']:>6.4f}"
        )


def apply_schema(conn) -> None:
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    conn.execute(schema_sql)


def truncate_tables(conn) -> None:
    conn.execute(
        "TRUNCATE TABLE game_sessions, weekly_metrics, users RESTART IDENTITY CASCADE"
    )


def copy_users(conn, first_seen: dict[int, datetime], last_seen: dict[int, datetime]) -> None:
    buf = io.StringIO()
    for user_id in sorted(first_seen):
        buf.write(
            f"{user_id}\t{first_seen[user_id].isoformat()}\t{last_seen[user_id].isoformat()}\n"
        )
    buf.seek(0)
    with conn.cursor() as cur:
        with cur.copy(
            "COPY users (user_id, first_seen_at, last_seen_at) FROM STDIN"
        ) as copy:
            copy.write(buf.read())
    # Keep the serial sequence ahead of explicit IDs.
    conn.execute(
        "SELECT setval(pg_get_serial_sequence('users', 'user_id'), "
        "(SELECT COALESCE(MAX(user_id), 1) FROM users))"
    )


def copy_sessions(conn, sessions: list[SessionRow]) -> None:
    buf = io.StringIO()
    for s in sessions:
        buf.write(
            f"{s.user_id}\t{s.started_at.isoformat()}\t{s.duration_seconds}\t"
            f"{s.spin_count}\t{s.amount_spent:.2f}\t{s.amount_won:.2f}\n"
        )
    buf.seek(0)
    with conn.cursor() as cur:
        with cur.copy(
            "COPY game_sessions "
            "(user_id, started_at, duration_seconds, spin_count, amount_spent, amount_won) "
            "FROM STDIN"
        ) as copy:
            copy.write(buf.read())


def copy_weekly(conn, weekly_rows: list[dict]) -> None:
    buf = io.StringIO()
    for row in weekly_rows:
        buf.write(
            f"{row['week_start'].isoformat()}\t"
            f"{row['weekly_active_users']}\t"
            f"{row['session_count']}\t"
            f"{row['avg_session_minutes']:.2f}\t"
            f"{row['total_spent']:.2f}\t"
            f"{row['total_won']:.2f}\t"
            f"{row['net_revenue']:.2f}\t"
            f"{row['win_rate']:.4f}\n"
        )
    buf.seek(0)
    with conn.cursor() as cur:
        with cur.copy(
            "COPY weekly_metrics "
            "(week_start, weekly_active_users, session_count, avg_session_minutes, "
            "total_spent, total_won, net_revenue, win_rate) FROM STDIN"
        ) as copy:
            copy.write(buf.read())


def seed_database(
    database_url: str,
    first_seen: dict[int, datetime],
    last_seen: dict[int, datetime],
    sessions: list[SessionRow],
    weekly_rows: list[dict],
) -> None:
    psycopg, _sql = require_psycopg()
    with psycopg.connect(database_url) as conn:
        conn.execute("SET client_min_messages TO WARNING")
        apply_schema(conn)
        truncate_tables(conn)
        copy_users(conn, first_seen, last_seen)
        copy_sessions(conn, sessions)
        copy_weekly(conn, weekly_rows)
        conn.commit()


def main() -> None:
    args = parse_args()
    rng = random.Random(args.seed)

    first_seen, last_seen, sessions, weekly_rows = generate_dataset(rng)
    print_summary(weekly_rows, len(sessions), len(first_seen))

    if args.dry_run:
        print("dry-run: skipped database write")
        return

    if not args.database_url:
        print(
            "DATABASE_URL is required (or pass --database-url). "
            "Use the Neon owner/writer connection string, not demo_reader.",
            file=sys.stderr,
        )
        raise SystemExit(2)

    seed_database(args.database_url, first_seen, last_seen, sessions, weekly_rows)
    print(f"seeded {len(first_seen)} users / {len(sessions)} sessions into Postgres")


if __name__ == "__main__":
    main()
