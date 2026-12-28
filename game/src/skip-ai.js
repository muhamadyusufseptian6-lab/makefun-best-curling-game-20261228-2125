// The opposing skip. She reads the house the way the scoreTheEnd rules do:
// protect a counting stone with a guard, take out yours when you sit shot,
// draw behind cover when she has the hammer, and peel when she is chasing.
import { HOUSE, distToButton, inHouse } from "./sheet-geometry.js";
import { scoreTheEnd, stonesLeft } from "./match-state.js";
import { aimAngleForTarget } from "./shot-planner.js";

export function bestStoneOf(stones, team) {
  const mine = stones.filter((s) => s.team === team && inHouse(s));
  return mine.sort((a, b) => distToButton(a) - distToButton(b))[0] || null;
}
export function guardInFrontOf(stones, team) {
  return stones.some((s) => s.team === team && s.x > 560 && s.x < HOUSE.x - 90 &&
    Math.abs(s.y - HOUSE.y) < 70);
}

// Returns { call, aimAngle, speed, spin, sweeping } for Mara's next stone.
export function chooseSkipShot(match, err, rand) {
  const stones = match.stones;
  const standing = scoreTheEnd(stones);
  const herBest = bestStoneOf(stones, "mara");
  const yourBest = bestStoneOf(stones, "you");
  const last = stonesLeft(match, "mara") === 1;
  const wobble = () => (rand() * 2 - 1) * err;
  const plan = (call, target, speed, spin, sweeping) => ({
    call, speed: speed + wobble() * 0.9, spin,
    aimAngle: aimAngleForTarget({ x: target.x + wobble(), y: target.y + wobble() }, speed, spin),
    sweeping,
  });
  if (yourBest && standing.team === "you" && !guardInFrontOf(stones, "you") && stonesLeft(match, "mara") > 1)
    return plan("TAKEOUT", yourBest, 396, yourBest.y > HOUSE.y ? -0.5 : 0.5, false);
  if (herBest && standing.team === "mara" && !guardInFrontOf(stones, "mara") && !last)
    return plan("GUARD", { x: HOUSE.x - 168, y: herBest.y }, 236, herBest.y > HOUSE.y ? 1 : -1, true);
  if (last && match.hammer === "mara")
    return plan("DRAW FOR THE END", { x: HOUSE.x - 6, y: HOUSE.y }, 252, rand() > 0.5 ? 1 : -1, true);
  if (yourBest && standing.team === "you")
    return plan("FREEZE", { x: yourBest.x - 26, y: yourBest.y }, 260, yourBest.y > HOUSE.y ? -1 : 1, true);
  const side = rand() > 0.5 ? 1 : -1;
  return plan("DRAW", { x: HOUSE.x - 18 + rand() * 30, y: HOUSE.y + side * (26 + rand() * 34) },
    252, side, true);
}
