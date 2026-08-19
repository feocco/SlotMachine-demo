# AGENTS.md

## Cursor Cloud specific instructions

This repo has two independent pieces:

- **Katipunero Slot Machine** — a pygame desktop game. The current version is `slotmachine0_4.py` (run this). `slotmachine0_3.py` is an older but still Python 3 version. `slotmachine0_1.py` and `slotmachine0_2.py` are legacy Python 2 (they use `print` statements and will not byte-compile on Python 3) — ignore them.
- **Analytics tooling** — `analytics/seed.py` (synthetic Neon Postgres seeder) and the `weekly-product-digest` skill's chart script at `.cursor/skills/weekly-product-digest/scripts/plot_weekly_series.py`. See `analytics/README.md` and the skill's `SKILL.md`; do not duplicate those docs here.

### Dependencies

Python 3 with `pygame`, `matplotlib`, and `psycopg[binary]`, installed by the update script via `pip --break-system-packages` (all three ship prebuilt cp312 wheels, so no build toolchain is needed). A `venv` is intentionally not used: `python3.12-venv` is not in the base image, whereas `pip --break-system-packages` needs no extra system package.

### Running the game

Run from the repository root (asset paths like `images/`, `sounds/`, `fonts/` are relative):

```bash
SDL_AUDIODRIVER=dummy DISPLAY=:1 python3 slotmachine0_4.py
```

Non-obvious caveats:

- **Audio**: the VM has no audio device, so `pygame.mixer.init()` will fail unless you set `SDL_AUDIODRIVER=dummy`. The game is fully playable (bet/spin/win/lose) without sound.
- **Display**: a desktop is available on `DISPLAY=:1` (used for computer-use/GUI testing). For a pure headless smoke test add `SDL_VIDEODRIVER=dummy`.
- The repeated `libpng warning: iCCP: known incorrect sRGB profile` lines are harmless (baked into the PNG assets).

### Analytics tooling

- `python3 analytics/seed.py --dry-run` generates and prints 26 weeks of data with no database — use it to verify the seeder offline.
- Real seeding (`python3 analytics/seed.py`) needs `DATABASE_URL` (an external Neon Postgres owner URL) which is **not** present in this environment; treat live seeding as out of scope unless that secret is provided.
- The chart script reads a JSON file of queried weekly rows and writes PNGs with matplotlib (headless Agg backend works). See the skill `SKILL.md` for the JSON shape and the exact invocation.

### Lint / test / build

There is no lint config, no automated test suite, and no build step in this repo. "Build" verification is just byte-compiling the active Python files (`python3 -m py_compile slotmachine0_3.py slotmachine0_4.py analytics/seed.py .cursor/skills/weekly-product-digest/scripts/plot_weekly_series.py`).
