// Staged screenshot scenes (?shot=cover|takeout|score|hammer). Each is a real
// match state rendered by the game's own code, frozen mid-story so a single
// frame shows the sheet, both teams, the brush trail, end, hammer and score.
import { makeStone } from "./stone-physics.js";
import { HOUSE, CENTRE_Y } from "./sheet-geometry.js";
import { aimAngleForTarget } from "./shot-planner.js";

function stone(team, x, y, angle = 0.4) {
  const s = makeStone(team, x, y); s.thrown = true; s.angle = angle; return s;
}
function trailBehind(x, y, bend, n = 46) {
  const trail = [];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    trail.push({
      x: x - (1 - t) * 330, y: y - Math.sin(t * Math.PI * 0.62) * bend * (1 - t * 0.4),
      px: 0.12, py: 0.99, born: -i * 0.045, side: i % 2 ? 1 : -1,
    });
  }
  return trail;
}
function baseMatch(match) {
  match.end = 6; match.hammer = "you";
  match.ends = [
    { team: "mara", points: 1 }, { team: "you", points: 2 }, { team: null, points: 0 },
    { team: "you", points: 2 }, { team: "mara", points: 3 },
  ];
  match.score = { you: 4, mara: 4 };
  match.thrown = { you: 5, mara: 6 };
  match.staged = true;
}
export function stageCover(match, aim) {
  baseMatch(match);
  match.phase = "slide";
  match.message = "DRAW TO THE BUTTON — sweep to hold the line straight!";
  const sliding = stone("you", 586, CENTRE_Y + 52, 0.9);
  sliding.vx = 150; sliding.vy = -14; sliding.moving = true;
  match.stones = [
    stone("mara", HOUSE.x - 196, CENTRE_Y - 30),            // gold guard
    stone("you", HOUSE.x - 158, CENTRE_Y + 58),             // red guard
    stone("mara", HOUSE.x - 26, CENTRE_Y - 34),             // gold in the eight-foot
    stone("you", HOUSE.x + 30, CENTRE_Y + 40),              // red in the eight-foot
    stone("mara", HOUSE.x + 58, CENTRE_Y - 62),
    stone("you", HOUSE.x - 62, CENTRE_Y + 74),
    stone("mara", HOUSE.x + 6, CENTRE_Y + 8),               // gold sitting shot
    sliding,
  ];
  match.brushTrail = trailBehind(sliding.x, sliding.y, 52);
  match.sweepingStone = sliding;
  aim.call = "DRAW"; aim.speed = 252; aim.spin = 1;
}
export function stageTakeout(match, aim) {
  baseMatch(match);
  match.phase = "slide"; match.end = 7; match.hammer = "mara";
  match.ends.push({ team: "you", points: 2 });
  match.score = { you: 6, mara: 4 };
  match.message = "TAKEOUT! Red removes the shot stone and rolls open.";
  const shooter = stone("you", HOUSE.x - 58, CENTRE_Y - 18, 1.4);
  shooter.vx = 90; shooter.vy = 80; shooter.moving = true;
  const struck = stone("mara", HOUSE.x + 34, CENTRE_Y + 30, 0.2);
  struck.vx = 230; struck.vy = 70; struck.moving = true;
  match.stones = [
    stone("mara", HOUSE.x - 178, CENTRE_Y + 44),
    stone("you", HOUSE.x - 44, CENTRE_Y + 78),
    stone("mara", HOUSE.x + 52, CENTRE_Y - 66),
    stone("you", HOUSE.x + 78, CENTRE_Y + 44),
    shooter, struck,
  ];
  match.brushTrail = trailBehind(shooter.x, shooter.y, 26, 34);
  match.sweepingStone = null;
  match.flash = { x: HOUSE.x - 16, y: CENTRE_Y + 2, age: 0.16 };
  aim.call = "TAKEOUT"; aim.speed = 392; aim.spin = -0.5;
}
export function stageScore(match, aim) {
  baseMatch(match);
  match.phase = "enddone"; match.end = 8; match.hammer = "mara";
  match.ends = [
    { team: "mara", points: 1 }, { team: "you", points: 2 }, { team: null, points: 0 },
    { team: "you", points: 2 }, { team: "mara", points: 3 }, { team: "you", points: 1 },
    { team: "mara", points: 1 }, { team: "you", points: 3 },
  ];
  match.score = { you: 8, mara: 5 };
  match.thrown = { you: 8, mara: 8 };
  match.message = "You score 3 in the eighth — the hammer stone did it.";
  match.banner = { title: "YOU SCORE 3", sub: "Counting stones ringed in gold · final 8 — 5 · Khatulistiwa CC is yours" };
  match.stones = [
    stone("you", HOUSE.x - 4, CENTRE_Y + 2),     // button, counts 1
    stone("you", HOUSE.x + 34, CENTRE_Y - 30),   // counts 2
    stone("you", HOUSE.x - 48, CENTRE_Y + 44),   // counts 3
    stone("mara", HOUSE.x + 76, CENTRE_Y + 52),  // gold, farther out
    stone("mara", HOUSE.x - 150, CENTRE_Y - 66), // guard
    stone("you", HOUSE.x - 176, CENTRE_Y + 30),
  ];
  match.brushTrail = trailBehind(HOUSE.x - 4, CENTRE_Y + 2, 40, 40);
  aim.call = "DRAW"; aim.speed = 252; aim.spin = 1;
}
export function stageHammer(match, aim) {
  baseMatch(match);
  match.phase = "aim"; match.end = 8; match.hammer = "you";
  match.ends = [
    { team: "mara", points: 1 }, { team: "you", points: 2 }, { team: null, points: 0 },
    { team: "you", points: 2 }, { team: "mara", points: 3 }, { team: "you", points: 1 },
    { team: "mara", points: 1 },
  ];
  match.score = { you: 5, mara: 5 };
  match.thrown = { you: 7, mara: 8 };
  match.message = "HAMMER STONE. Draw inside her gold for the match.";
  match.stones = [
    stone("mara", HOUSE.x - 188, CENTRE_Y - 18),
    stone("you", HOUSE.x - 140, CENTRE_Y + 64),
    stone("mara", HOUSE.x - 18, CENTRE_Y - 22),  // gold shot stone
    stone("you", HOUSE.x + 44, CENTRE_Y + 48),
    stone("mara", HOUSE.x + 64, CENTRE_Y - 44),
    stone("you", HOUSE.x - 70, CENTRE_Y - 78),
  ];
  match.brushTrail = trailBehind(HOUSE.x - 70, CENTRE_Y - 78, 30, 26);
  aim.call = "DRAW"; aim.speed = 252; aim.spin = 1;
  aim.angle = aimAngleForTarget({ x: HOUSE.x - 8, y: HOUSE.y + 4 }, aim.speed, aim.spin);
}
export const STAGED_SHOTS = { cover: stageCover, takeout: stageTakeout, score: stageScore, hammer: stageHammer };
