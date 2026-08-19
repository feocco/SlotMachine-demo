#!/usr/bin/env python3
"""Plot Katipunero weekly series from queried JSON. Does not invent points."""

from __future__ import annotations

import argparse
import json
from datetime import date, datetime
from pathlib import Path


def _parse_week(value: str) -> date:
    return datetime.strptime(value[:10], "%Y-%m-%d").date()


def _as_float(value: object) -> float:
    return float(value)


def load_weeks(payload: dict) -> list[dict]:
    rows = payload.get("weeks")
    if not isinstance(rows, list) or not rows:
        raise SystemExit("JSON must contain a non-empty 'weeks' array of queried rows.")

    weeks: list[dict] = []
    for row in rows:
        week_start = _parse_week(str(row["week_start"]))
        wau = _as_float(row["weekly_active_users"])
        minutes = _as_float(row["avg_session_minutes"])
        sessions = _as_float(row["session_count"])
        spa = sessions / wau if wau else 0.0
        weeks.append(
            {
                "week_start": week_start,
                "weekly_active_users": wau,
                "avg_session_minutes": minutes,
                "session_count": sessions,
                "sessions_per_active_user": spa,
            }
        )
    weeks.sort(key=lambda item: item["week_start"])
    return weeks


def first_week_below(weeks: list[dict], threshold: float) -> dict | None:
    for row in weeks:
        if row["avg_session_minutes"] < threshold:
            return row
    return None


def fmt_value(value: float) -> str:
    if abs(value - round(value)) < 1e-9:
        return f"{int(round(value)):,}"
    return f"{value:,.1f}"


def annotate_ends(ax, ys: list[float], launch: date, last: date) -> None:
    launch_y, last_y = ys[0], ys[-1]
    ax.scatter([launch, last], [launch_y, last_y], color="#f54e00", zorder=3)
    ax.annotate(
        f"launch\n{launch.isoformat()}\n{fmt_value(launch_y)}",
        xy=(launch, launch_y),
        xytext=(8, 12),
        textcoords="offset points",
        fontsize=8,
        color="#26251e",
    )
    ax.annotate(
        f"last week\n{last.isoformat()}\n{fmt_value(last_y)}",
        xy=(last, last_y),
        xytext=(-72, 12),
        textcoords="offset points",
        fontsize=8,
        color="#26251e",
    )


def style(ax, title: str) -> None:
    ax.set_title(title, loc="left", fontsize=12, color="#26251e", pad=10)
    ax.set_facecolor("#f7f7f4")
    ax.figure.set_facecolor("#f7f7f4")
    ax.tick_params(colors="#26251e")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color("#e1e0db")
    ax.spines["bottom"].set_color("#e1e0db")
    ax.grid(axis="y", color="#e1e0db", linewidth=0.8)
    ax.set_axisbelow(True)


def plot_series(weeks: list[dict], output_dir: Path) -> None:
    import matplotlib.dates as mdates
    import matplotlib.pyplot as plt

    xs = [row["week_start"] for row in weeks]
    launch, last = xs[0], xs[-1]
    output_dir.mkdir(parents=True, exist_ok=True)

    def save(fig, name: str) -> None:
        fig.autofmt_xdate()
        fig.tight_layout()
        path = output_dir / name
        fig.savefig(path, dpi=140)
        plt.close(fig)
        print(path)

    locator = mdates.AutoDateLocator()
    formatter = mdates.DateFormatter("%b %d")

    fig, ax = plt.subplots(figsize=(9, 4.2))
    wau = [row["weekly_active_users"] for row in weeks]
    ax.plot(xs, wau, color="#f54e00", linewidth=2)
    annotate_ends(ax, wau, launch, last)
    ax.xaxis.set_major_locator(locator)
    ax.xaxis.set_major_formatter(formatter)
    ax.set_ylabel("Weekly active users")
    style(ax, "WAU")
    save(fig, "wau.png")

    fig, ax = plt.subplots(figsize=(9, 4.2))
    minutes = [row["avg_session_minutes"] for row in weeks]
    ax.plot(xs, minutes, color="#f54e00", linewidth=2)
    ax.axhline(30, color="#26251e", linewidth=1, linestyle="--", alpha=0.55)
    ax.text(xs[0], 30.4, "30 min", fontsize=8, color="#26251e")
    crossed = first_week_below(weeks, 30)
    still_under = weeks[-1]["avg_session_minutes"] < 30
    if crossed and still_under:
        ax.scatter(
            [crossed["week_start"]],
            [crossed["avg_session_minutes"]],
            color="#26251e",
            zorder=3,
        )
        ax.annotate(
            f"first week < 30 min\n{crossed['week_start'].isoformat()}",
            xy=(crossed["week_start"], crossed["avg_session_minutes"]),
            xytext=(8, -28),
            textcoords="offset points",
            fontsize=8,
            color="#26251e",
        )
    annotate_ends(ax, minutes, launch, last)
    ax.xaxis.set_major_locator(locator)
    ax.xaxis.set_major_formatter(formatter)
    ax.set_ylabel("Minutes")
    style(ax, "Avg session minutes")
    save(fig, "avg_session_minutes.png")

    fig, ax = plt.subplots(figsize=(9, 4.2))
    spa = [row["sessions_per_active_user"] for row in weeks]
    ax.plot(xs, spa, color="#f54e00", linewidth=2)
    annotate_ends(ax, spa, launch, last)
    ax.xaxis.set_major_locator(locator)
    ax.xaxis.set_major_formatter(formatter)
    ax.set_ylabel("Sessions / WAU")
    style(ax, "Sessions per active user")
    save(fig, "sessions_per_active_user.png")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, help="JSON file of queried weekly_metrics rows")
    parser.add_argument("--output-dir", required=True, help="Directory for PNG charts")
    args = parser.parse_args()

    payload = json.loads(Path(args.input).read_text())
    plot_series(load_weeks(payload), Path(args.output_dir))


if __name__ == "__main__":
    main()
