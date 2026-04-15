import {
  GRID_COLS,
  GRID_ROWS,
  STEP_MS,
  INTERNALS,
  createInitialState,
  tick,
  advanceTime,
  queueMove,
  togglePause,
  resetState,
  renderStateText
} from "./game-core.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const partsEl = document.getElementById("parts");
const phaseEl = document.getElementById("phase");
const effectEl = document.getElementById("effect");
const eventEl = document.getElementById("event");

const TILE = 34;
canvas.width = GRID_COLS * TILE;
canvas.height = GRID_ROWS * TILE;

let state = createInitialState(198905);
let accumulator = 0;
let lastFrame = performance.now();

function drawCell(x, y, fill, stroke = null) {
  ctx.fillStyle = fill;
  ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(x * TILE + 1, y * TILE + 1, TILE - 2, TILE - 2);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < GRID_ROWS; y += 1) {
    for (let x = 0; x < GRID_COLS; x += 1) {
      const tile = state.grid[y][x];
      if (tile === INTERNALS.TILE_BLOCK) drawCell(x, y, "#483d8b");
      else if (tile === INTERNALS.TILE_EXIT) drawCell(x, y, "#2f9e44", "#d3f9d8");
      else drawCell(x, y, "#10151f");
    }
  }

  for (const part of state.shipParts) {
    if (part.collected) continue;
    drawCell(part.x, part.y, "#fcc419", "#fff3bf");
  }

  for (const earthling of state.earthlings) {
    drawCell(earthling.x, earthling.y, "#ff6b6b", "#ffc9c9");
  }

  drawCell(state.player.x, state.player.y, "#4dabf7", "#d0ebff");

  scoreEl.textContent = String(Math.floor(state.score));
  partsEl.textContent = `${state.shipParts.filter((p) => p.collected).length}/${state.shipParts.length}`;
  phaseEl.textContent = state.phase;
  effectEl.textContent = state.activeEffect;
  eventEl.textContent = state.lastEvent;
}

function step(ms) {
  accumulator += ms;
  while (accumulator >= STEP_MS) {
    tick(state);
    accumulator -= STEP_MS;
  }
}

function frame(now) {
  const delta = now - lastFrame;
  lastFrame = now;
  if (state.phase !== "paused") step(delta);
  draw();
  requestAnimationFrame(frame);
}

function restart(seed = 198905) {
  state = createInitialState(seed);
  accumulator = 0;
  draw();
}

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") queueMove(state, 0, -1);
  if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") queueMove(state, 0, 1);
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") queueMove(state, -1, 0);
  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") queueMove(state, 1, 0);

  if (event.key.toLowerCase() === "p") {
    togglePause(state);
  }

  if (event.key.toLowerCase() === "r") {
    restart(198905);
  }

  if (event.key === "Enter" && (state.phase === "won" || state.phase === "gameover")) {
    restart(198905);
  }
});

window.advanceTime = (ms) => {
  advanceTime(state, ms);
  draw();
  return renderStateText(state);
};

window.render_game_to_text = () => renderStateText(state);
window.__gameState = () => state;

restart(198905);
requestAnimationFrame(frame);
