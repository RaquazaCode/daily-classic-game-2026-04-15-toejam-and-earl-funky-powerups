export const STEP_MS = 100;
export const GRID_COLS = 20;
export const GRID_ROWS = 14;

const TILE_EMPTY = 0;
const TILE_BLOCK = 1;
const TILE_EXIT = 2;

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1]
];

function createRng(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function key(x, y) {
  return `${x},${y}`;
}

function isInside(x, y) {
  return x >= 0 && y >= 0 && x < GRID_COLS && y < GRID_ROWS;
}

function isWalkable(grid, x, y) {
  if (!isInside(x, y)) return false;
  return grid[y][x] !== TILE_BLOCK;
}

function generateBlockSet(rng) {
  const blocks = new Set();
  const protectedCells = new Set([key(1, 1), key(18, 12)]);

  for (let y = 0; y < GRID_ROWS; y += 1) {
    for (let x = 0; x < GRID_COLS; x += 1) {
      if (x === 0 || y === 0 || x === GRID_COLS - 1 || y === GRID_ROWS - 1) {
        blocks.add(key(x, y));
        continue;
      }
      if (protectedCells.has(key(x, y))) continue;
      if ((x % 4 === 0 && y % 3 !== 0) || (y % 4 === 0 && x % 3 !== 0)) {
        if (rng() < 0.48) blocks.add(key(x, y));
      }
      if (rng() < 0.06) blocks.add(key(x, y));
    }
  }

  // Ensure a guaranteed corridor from spawn to exit.
  const corridor = [
    [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1],
    [10, 1], [11, 1], [12, 1], [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1],
    [18, 2], [18, 3], [18, 4], [18, 5], [18, 6], [18, 7], [18, 8], [18, 9], [18, 10], [18, 11], [18, 12]
  ];
  for (const [x, y] of corridor) blocks.delete(key(x, y));

  return blocks;
}

function buildGrid(blocks) {
  const grid = Array.from({ length: GRID_ROWS }, () => Array.from({ length: GRID_COLS }, () => TILE_EMPTY));
  for (const cell of blocks) {
    const [x, y] = cell.split(",").map(Number);
    grid[y][x] = TILE_BLOCK;
  }
  grid[12][18] = TILE_EXIT;
  return grid;
}

function randomEmptyCell(grid, rng, occupied) {
  for (let tries = 0; tries < 1200; tries += 1) {
    const x = 1 + Math.floor(rng() * (GRID_COLS - 2));
    const y = 1 + Math.floor(rng() * (GRID_ROWS - 2));
    if (!isWalkable(grid, x, y)) continue;
    if (occupied.has(key(x, y))) continue;
    if ((x === 1 && y === 1) || (x === 18 && y === 12)) continue;
    return { x, y };
  }
  return { x: 2, y: 2 };
}

function applyFunkyEffect(state, forcedName = null) {
  const effects = ["boombox-speed", "rocket-skates", "spring-shoes", "tomato-rain"];
  const pick = forcedName || effects[Math.floor(state.rng() * effects.length)];
  state.activeEffect = pick;
  state.effectTicks = 18;

  if (pick === "boombox-speed") {
    state.playerSpeedTicks = 18;
    state.score += 45;
  } else if (pick === "rocket-skates") {
    state.earthlingSlowTicks = 20;
    state.score += 30;
  } else if (pick === "spring-shoes") {
    state.score += 25;
    for (const part of state.shipParts) {
      if (!part.collected) {
        const occupied = new Set(state.shipParts.filter((p) => !p.collected).map((p) => key(p.x, p.y)));
        occupied.add(key(state.player.x, state.player.y));
        for (const e of state.earthlings) occupied.add(key(e.x, e.y));
        const next = randomEmptyCell(state.grid, state.rng, occupied);
        part.x = next.x;
        part.y = next.y;
      }
    }
  } else if (pick === "tomato-rain") {
    state.heat += 12;
    state.score += 20;
  }

  state.lastEvent = `effect:${pick}`;
}

function createState(seed = 198905) {
  const rng = createRng(seed);
  const blocks = generateBlockSet(rng);
  const grid = buildGrid(blocks);

  const shipParts = [];
  const occupied = new Set([key(1, 1), key(18, 12)]);
  for (let i = 0; i < 4; i += 1) {
    const cell = randomEmptyCell(grid, rng, occupied);
    occupied.add(key(cell.x, cell.y));
    shipParts.push({ id: `part-${i + 1}`, x: cell.x, y: cell.y, collected: false });
  }

  const earthlings = [];
  for (let i = 0; i < 3; i += 1) {
    const cell = randomEmptyCell(grid, rng, occupied);
    occupied.add(key(cell.x, cell.y));
    earthlings.push({ id: `earthling-${i + 1}`, x: cell.x, y: cell.y });
  }

  return {
    seed,
    rng,
    grid,
    phase: "running",
    tick: 0,
    score: 0,
    heat: 0,
    steps: 0,
    player: { x: 1, y: 1 },
    shipParts,
    earthlings,
    queuedMove: null,
    queuedMoveAt: 0,
    moveCooldown: 0,
    playerSpeedTicks: 0,
    earthlingSlowTicks: 0,
    activeEffect: "none",
    effectTicks: 0,
    lastEvent: "start"
  };
}

export function createInitialState(seed = 198905) {
  return createState(seed);
}

export function queueMove(state, dx, dy) {
  if (state.phase !== "running") return;
  state.queuedMove = [dx, dy];
  state.queuedMoveAt = state.tick;
}

function tryMove(state, actor, dx, dy) {
  const nx = actor.x + dx;
  const ny = actor.y + dy;
  if (!isWalkable(state.grid, nx, ny)) return false;
  actor.x = nx;
  actor.y = ny;
  return true;
}

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function moveEarthling(state, earthling) {
  const player = state.player;
  const chaseFirst = distance(earthling, player) <= 5 || state.heat > 20;

  const options = [];
  if (chaseFirst) {
    if (player.x > earthling.x) options.push([1, 0]);
    if (player.x < earthling.x) options.push([-1, 0]);
    if (player.y > earthling.y) options.push([0, 1]);
    if (player.y < earthling.y) options.push([0, -1]);
  }
  const startIdx = Math.floor(state.rng() * DIRS.length);
  for (let i = 0; i < DIRS.length; i += 1) {
    options.push(DIRS[(startIdx + i) % DIRS.length]);
  }

  for (const [dx, dy] of options) {
    if (tryMove(state, earthling, dx, dy)) return;
  }
}

function resolvePlayerCell(state) {
  for (const part of state.shipParts) {
    if (!part.collected && part.x === state.player.x && part.y === state.player.y) {
      part.collected = true;
      state.score += 120;
      state.heat += 5;
      state.lastEvent = `ship-part:${part.id}`;
      return;
    }
  }

  if (state.grid[state.player.y][state.player.x] === TILE_EXIT) {
    const collected = state.shipParts.filter((p) => p.collected).length;
    if (collected === state.shipParts.length) {
      state.phase = "won";
      state.score += 350;
      state.lastEvent = "win";
    } else {
      state.lastEvent = "exit-locked";
    }
  }
}

function resolveEarthlingCollisions(state) {
  for (const earthling of state.earthlings) {
    if (earthling.x === state.player.x && earthling.y === state.player.y) {
      state.phase = "gameover";
      state.lastEvent = "caught";
      return;
    }
  }
}

export function tick(state, options = {}) {
  const force = Boolean(options.force);
  if (!force && state.phase !== "running") return state;
  if (state.phase === "won" || state.phase === "gameover") return state;

  state.tick += 1;

  if (state.effectTicks > 0) state.effectTicks -= 1;
  if (state.playerSpeedTicks > 0) state.playerSpeedTicks -= 1;
  if (state.earthlingSlowTicks > 0) state.earthlingSlowTicks -= 1;

  const moveEvery = state.playerSpeedTicks > 0 ? 1 : 2;
  const canMove = state.tick >= state.moveCooldown;
  if (canMove && state.queuedMove) {
    const [dx, dy] = state.queuedMove;
    if (tryMove(state, state.player, dx, dy)) {
      state.steps += 1;
      state.moveCooldown = state.tick + moveEvery;
      state.lastEvent = `move:${dx},${dy}`;
    }
    state.queuedMove = null;
  }

  if (state.tick % 7 === 0) {
    for (const earthling of state.earthlings) {
      if (state.earthlingSlowTicks > 0 && state.tick % 14 !== 0) continue;
      moveEarthling(state, earthling);
    }
  }

  if (state.tick % 23 === 0) {
    applyFunkyEffect(state);
  }

  resolvePlayerCell(state);
  resolveEarthlingCollisions(state);

  state.score += 1;
  state.heat = Math.max(0, state.heat - 0.3);
  return state;
}

export function advanceTime(state, ms) {
  const steps = Math.max(0, Math.floor(ms / STEP_MS));
  for (let i = 0; i < steps; i += 1) {
    tick(state, { force: true });
    if (state.phase === "won" || state.phase === "gameover") break;
  }
  return state;
}

export function togglePause(state) {
  if (state.phase === "running") {
    state.phase = "paused";
    state.lastEvent = "paused";
  } else if (state.phase === "paused") {
    state.phase = "running";
    state.lastEvent = "resumed";
  }
}

export function resetState(seed = null) {
  const nextSeed = seed ?? (198905 + Math.floor(Math.random() * 1000));
  return createInitialState(nextSeed);
}

export function applyManualEffect(state, name) {
  applyFunkyEffect(state, name);
}

export function renderStateText(state) {
  const collected = state.shipParts.filter((p) => p.collected).length;
  const shipText = state.shipParts
    .map((p) => `${p.id}:${p.collected ? "1" : `${p.x},${p.y}`}`)
    .join("|");
  const earthText = state.earthlings.map((e) => `${e.id}@${e.x},${e.y}`).join("|");

  return [
    `phase=${state.phase}`,
    `tick=${state.tick}`,
    `score=${Math.floor(state.score)}`,
    `player=${state.player.x},${state.player.y}`,
    `parts=${collected}/${state.shipParts.length}`,
    `effect=${state.activeEffect}:${state.effectTicks}`,
    `earthlings=${earthText || "none"}`,
    `ship=${shipText}`,
    `lastEvent=${state.lastEvent}`
  ].join("\n");
}

export const INTERNALS = {
  TILE_EMPTY,
  TILE_BLOCK,
  TILE_EXIT
};
