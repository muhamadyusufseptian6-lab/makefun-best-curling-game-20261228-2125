// Stone physics: pebbled-ice friction, spin curl that grows as the stone slows,
// and elastic stone-on-stone collisions. Fixed-step, so a shot replays identically.
import { STONE_R } from "./sheet-geometry.js";

export const ICE_FRICTION = 40;        // px/s^2 of deceleration on pebbled ice
export const SWEPT_FRICTION = 0.8;     // sweeping melts a film: the stone runs farther
export const SWEPT_CURL = 0.3;         // ...and the line straightens while you brush
export const RESTITUTION = 0.92;       // granite on granite keeps most of the energy

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, angle: 0, moving: false, thrown: false, trail: [] };
}
export function stoneSpeed(s) { return Math.hypot(s.vx, s.vy); }

// One fixed step of a sliding stone. Curl is a lateral acceleration from the
// rotation; it bites harder late in the shot, which is why draws bend at the end.
export function stepSlidingStone(s, dt, sweeping) {
  const speed = stoneSpeed(s);
  if (speed <= 0) { s.moving = false; return; }
  const friction = ICE_FRICTION * (sweeping ? SWEPT_FRICTION : 1);
  const curlBite = 10.5 * (150 / (speed + 110)) * (sweeping ? SWEPT_CURL : 1);
  const px = -s.vy / speed, py = s.vx / speed; // left-hand perpendicular of travel
  s.vx += px * s.spin * curlBite * dt;
  s.vy += py * s.spin * curlBite * dt;
  const slowed = Math.max(0, speed - friction * dt);
  if (slowed <= 1.2) { s.vx = 0; s.vy = 0; s.moving = false; return; }
  const keep = slowed / stoneSpeed(s);
  s.vx *= keep; s.vy *= keep;
  s.x += s.vx * dt; s.y += s.vy * dt;
  s.angle += s.spin * dt * 1.6;
}

// Equal-mass elastic collision with a whisper of tangential loss, so a takeout
// sends the struck stone away and the shooter rolls to the side like real granite.
export function collideStones(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy), min = STONE_R * 2;
  if (d === 0 || d >= min) return 0;
  const nx = dx / d, ny = dy / d;
  const push = (min - d) / 2;
  a.x -= nx * push; a.y -= ny * push;
  b.x += nx * push; b.y += ny * push;
  const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (rel <= 0) return 0;
  const impulse = rel * (1 + RESTITUTION) / 2;
  a.vx -= impulse * nx; a.vy -= impulse * ny;
  b.vx += impulse * nx; b.vy += impulse * ny;
  a.moving = stoneSpeed(a) > 1.2;
  b.moving = stoneSpeed(b) > 1.2;
  return rel; // closing speed, for the clack volume and the impact flash
}

export function stepAllStones(stones, dt, sweepingStone) {
  let hardestHit = 0;
  for (const s of stones) if (s.moving) stepSlidingStone(s, dt, s === sweepingStone);
  for (let i = 0; i < stones.length; i++)
    for (let j = i + 1; j < stones.length; j++)
      hardestHit = Math.max(hardestHit, collideStones(stones[i], stones[j]));
  return hardestHit;
}
export function anyStoneMoving(stones) { return stones.some((s) => s.moving); }
