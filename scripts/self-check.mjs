import { createInitialState, queueMove, advanceTime, renderStateText } from "../src/game-core.js";

const state = createInitialState(198905);
queueMove(state, 1, 0);
advanceTime(state, 1200);

const text = renderStateText(state);
if (!text.includes("phase=running") && !text.includes("phase=won") && !text.includes("phase=gameover")) {
  throw new Error("self-check failed: invalid phase in state text");
}

if (!text.includes("parts=")) {
  throw new Error("self-check failed: missing part tracking");
}

console.log("self-check ok");
console.log(text);
