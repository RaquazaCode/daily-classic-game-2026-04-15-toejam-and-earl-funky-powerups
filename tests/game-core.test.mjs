import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialState,
  queueMove,
  tick,
  advanceTime,
  applyManualEffect,
  renderStateText
} from "../src/game-core.js";

test("deterministic snapshot after fixed ticks", () => {
  const a = createInitialState(198905);
  const b = createInitialState(198905);
  advanceTime(a, 3000);
  advanceTime(b, 3000);
  assert.equal(renderStateText(a), renderStateText(b));
});

test("movement and scoring update after collecting part", () => {
  const state = createInitialState(198905);
  const target = state.shipParts.find((p) => !p.collected);
  state.player.x = target.x;
  state.player.y = target.y;
  tick(state, { force: true });
  assert.equal(target.collected, true);
  assert.equal(state.score >= 120, true);
});

test("pause blocks standard tick but force tick still advances", () => {
  const state = createInitialState(198905);
  state.phase = "paused";
  const before = state.tick;
  tick(state);
  assert.equal(state.tick, before);
  tick(state, { force: true });
  assert.equal(state.tick, before + 1);
});

test("manual funky effect changes runtime fields", () => {
  const state = createInitialState(198905);
  applyManualEffect(state, "boombox-speed");
  assert.equal(state.activeEffect, "boombox-speed");
  assert.equal(state.playerSpeedTicks > 0, true);
});

test("queued movement applies on next simulation step", () => {
  const state = createInitialState(198905);
  const { x, y } = state.player;
  queueMove(state, 1, 0);
  tick(state, { force: true });
  assert.equal(state.player.x !== x || state.player.y !== y, true);
});
