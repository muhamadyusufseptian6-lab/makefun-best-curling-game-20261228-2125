// Shot planner: named weights, the predicted curl arc the skip sees while
// aiming, and the four calls a skip actually makes.
import { HACK, HOUSE } from "./sheet-geometry.js";
import { makeStone, stepSlidingStone, stoneSpeed } from "./stone-physics.js";

// Weight is release speed in px/s. The zones are what a skip shouts.
export const WEIGHT_ZONES = [
  { name: "GUARD", speed: 232 }, { name: "DRAW", speed: 252 },
  { name: "HIT & ROLL", speed: 318 }, { name: "TAKEOUT", speed: 392 },
  { name: "PEEL", speed: 470 },
];
export function weightName(speed) {
  let best = WEIGHT_ZONES[0];
  for (const z of WEIGHT_ZONES) if (Math.abs(z.speed - speed) < Math.abs(best.speed - speed)) best = z;
  return best.name;
}
export const SHOT_CALLS = [
  { key: "1", call: "DRAW", note: "onto the button", speed: 252 },
  { key: "2", call: "GUARD", note: "front of house", speed: 234 },
  { key: "3", call: "TAKEOUT", note: "remove theirs", speed: 392 },
  { key: "4", call: "FREEZE", note: "touching theirs", speed: 258 },
];

// Simulate a throw on a ghost stone: the dotted arc, and where it would stop
// with nobody sweeping. Collisions are not predicted — that is the gamble.
export function predictCurlArc(aimAngle, speed, spin) {
  const ghost = makeStone("you", HACK.x, HACK.y);
  ghost.vx = Math.cos(aimAngle) * speed;
  ghost.vy = Math.sin(aimAngle) * speed;
  ghost.spin = spin; ghost.moving = true;
  const points = [];
  for (let i = 0; i < 60 * 14 && ghost.moving; i++) {
    stepSlidingStone(ghost, 1 / 60, false);
    if (i % 7 === 0) points.push({ x: ghost.x, y: ghost.y });
    if (ghost.x > HOUSE.x + 190) break;
  }
  return { points, stop: { x: ghost.x, y: ghost.y }, speedLeft: stoneSpeed(ghost) };
}
// Aim angle that lands a draw on a target once the curl has bent it: solve by
// trying offsets, the way a skip reads the ice a little wider than the broom.
export function aimAngleForTarget(target, speed, spin) {
  let best = Math.atan2(target.y - HACK.y, target.x - HACK.x), bestErr = 1e9;
  for (let off = -0.14; off <= 0.14; off += 0.004) {
    const base = Math.atan2(target.y - HACK.y, target.x - HACK.x) + off;
    const { stop } = predictCurlArc(base, speed, spin);
    const err = Math.hypot(stop.x - target.x, stop.y - target.y);
    if (err < bestErr) { bestErr = err; best = base; }
  }
  return best;
}
