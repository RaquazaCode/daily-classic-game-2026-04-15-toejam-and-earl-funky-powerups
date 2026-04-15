# Design

## Concept
- Classic inspiration: ToeJam & Earl (top-down city exploration and retrieval loop).
- Run twist: **funky power-up effects** that periodically alter pacing and player pressure.

## MVP Loop
1. Spawn in a randomized city grid.
2. Explore to collect four ship parts.
3. Avoid patrolling/chasing earthlings.
4. Reach elevator tile after collecting all parts.

## Determinism
- Fixed-step simulation at `100ms` per tick.
- Seeded layout and deterministic effect cadence.
- Browser automation hook can deterministically advance simulation time.

## Controls
- Move: Arrow keys / WASD
- Pause/Resume: `P`
- Reset: `R`
- Restart after result: `Enter`
