# daily-classic-game-2026-04-15-toejam-and-earl-funky-powerups

<div align="center">
  <h3>Deterministic ToeJam & Earl-inspired city run where funky presents constantly warp pacing.</h3>
  <p>Collect all ship parts, survive earthling pressure, and reach the elevator while fixed-step simulation guarantees reproducible automation runs.</p>
</div>

<div align="center">
  <h3>Media</h3>
  <img src="./artifacts/playwright/screen-start.png" alt="Start screen" width="72%" />
</div>

## Quick Start
```bash
/opt/homebrew/bin/pnpm install
/opt/homebrew/bin/pnpm dev
```

## How To Play
- Move with `Arrow Keys` or `WASD`.
- Collect all four ship parts.
- Avoid earthlings that patrol and chase as heat rises.
- Reach the elevator (green tile) after collecting all parts.
- Pause with `P`, reset with `R`, restart ended rounds with `Enter`.

## Rules
- The game runs at deterministic `100ms` fixed steps.
- Earthlings move on a deterministic cadence and can catch the player on contact.
- The elevator only allows victory after all parts are collected.
- Collision with an earthling ends the run immediately.

## Scoring
- `+120` per ship part collected.
- `+20` to `+45` when funky effects trigger.
- `+1` passive score per simulation tick.
- `+350` victory bonus after extracting with all parts.

## Twist
- **Funky power-up effects**: random-but-seeded present effects (speed boost, enemy slowdown, part shuffle, heat surge) periodically alter route planning.

## Verification
```bash
/opt/homebrew/bin/pnpm test
/opt/homebrew/bin/pnpm build
/opt/homebrew/bin/pnpm capture
```

## Project Layout
- `src/` game loop, deterministic rules, renderer, and browser hooks
- `tests/` deterministic and rule-level assertions
- `scripts/` self-check, build copy, and Playwright capture
- `docs/plans/` implementation plan and action payload
- `artifacts/playwright/` screenshots and GIF captures
- `assets/` static files copied during build

## GIF Captures
- Opening Roam: `artifacts/playwright/clip-01-opening-roam.gif`
- Funky Effect Cycle: `artifacts/playwright/clip-02-funky-effect-cycle.gif`
- Pressure Finish: `artifacts/playwright/clip-03-pressure-finish.gif`
