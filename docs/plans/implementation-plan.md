# Implementation Plan

1. Build a deterministic top-down exploration loop inspired by ToeJam & Earl.
2. Apply the selected twist: periodic funky power-up effects that alter movement and scoring.
3. Add fixed-step simulation (`100ms`) with keyboard input, collision rules, win/lose states, restart, and pause.
4. Expose browser hooks required for automation: `window.advanceTime(ms)` and `window.render_game_to_text()`.
5. Verify with tests, self-check, build, and Playwright capture artifacts.
