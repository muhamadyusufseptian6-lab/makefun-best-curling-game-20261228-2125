// EQUATOR ICE — the first curling club on the equator. You skip the reds
// against Mara's golds over 8 ends: aim the broom, set the weight, choose the
// turn, release, then sweep to bend the line. Hammer to whoever did not score.
import { HACK, HOUSE, TEAMS, inPlay } from "./sheet-geometry.js";
import { makeStone, stepAllStones, anyStoneMoving } from "./stone-physics.js";
import { newMatch, scoreTheEnd, hammerAfterEnd, matchWinner, otherTeam, stonesLeft, CLUB_LADDER } from "./match-state.js";
import { predictCurlArc, aimAngleForTarget, SHOT_CALLS } from "./shot-planner.js";
import { chooseSkipShot, bestStoneOf } from "./skip-ai.js";
import { makeBrushTrail, layBrushStroke, drawBrushTrail, drawSweepers, sweepingHelps } from "./brush-sweeping.js";
import { drawSheetFromAbove, drawStone, drawAimArc, drawImpactFlash, drawStoneRack } from "./rink-render.js";
import { drawTitleBar, drawShotPanel, drawScoreboard, drawHelpOverlay, drawMatchBanner } from "./hud-scoreboard.js";
import { callTheShot, callTheEnd, standingLine } from "./commentary.js";
import { stoneClack, brushHiss, releaseRumble, toggleMute } from "./sound-synth.js";
import { STAGED_SHOTS } from "./staged-shots.js";

const canvas = document.getElementById("rink");
const ctx = canvas.getContext("2d");
let seed = 20261229;
const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

let match = newMatch(0);
match.brushTrail = makeBrushTrail();
match.message = "Mara throws first — she has no hammer this end. Watch her guard.";
const aim = { angle: 0.02, speed: 252, spin: 1, call: "DRAW" };
let mouse = { x: HOUSE.x, y: HOUSE.y }, mouseDown = false, spaceDown = false;
let time = 0, phaseTimer = 0, helpOpen = false, fastForward = false;
let slidingStone = null, aiSweeping = false, stonesBeforeShot = 0;

const shotName = new URLSearchParams(location.search).get("shot");
if (shotName && STAGED_SHOTS[shotName]) STAGED_SHOTS[shotName](match, aim);
else { match.phase = "mara"; phaseTimer = 1.4; }

function throwStone(team, angle, speed, spin, sweeping) {
  const s = makeStone(team, HACK.x, HACK.y);
  s.vx = Math.cos(angle) * speed; s.vy = Math.sin(angle) * speed;
  s.spin = spin; s.moving = true; s.thrown = true;
  match.stones.push(s);
  match.thrown[team]++;
  match.lastShotTrail = [];
  slidingStone = s; aiSweeping = sweeping;
  stonesBeforeShot = match.stones.filter((o) => o.team !== team).length;
  match.phase = "slide";
  releaseRumble();
}
function playerThrow() {
  if (match.phase !== "aim") return;
  throwStone("you", aim.angle, aim.speed, aim.spin, false);
  match.message = `${aim.call} away — hold SPACE to sweep, release to let it curl.`;
}
function maraThrow() {
  const plan = chooseSkipShot(match, CLUB_LADDER[match.clubIndex].err, rand);
  match.message = `Mara calls ${plan.call}.`;
  throwStone("mara", plan.aimAngle, plan.speed, plan.spin, plan.sweeping);
}
function settleAfterShot() {
  const before = stonesBeforeShot;
  match.stones = match.stones.filter((s) => inPlay(s));
  const removed = before - match.stones.filter((s) => s.team !== slidingStone.team).length;
  if (match.stones.includes(slidingStone))
    match.message = callTheShot(match, slidingStone, Math.max(0, removed));
  else match.message = "That one is gone — out of play, no score from it.";
  slidingStone = null; brushHiss(false);
  const done = stonesLeft(match, "you") === 0 && stonesLeft(match, "mara") === 0;
  if (done) return finishEnd();
  match.turn = otherTeam(match.turn);
  if (match.turn === "you") { match.phase = "aim"; aim.call = "DRAW"; aim.speed = 252; }
  else { match.phase = "mara"; phaseTimer = 1.15; }
}
function finishEnd() {
  const result = scoreTheEnd(match.stones);
  match.ends[match.end - 1] = { team: result.team, points: result.points };
  if (result.team) match.score[result.team] += result.points;
  match.hammer = hammerAfterEnd(result.team, match.hammer);
  match.message = callTheEnd(match, result);
  match.phase = "enddone"; phaseTimer = 3.4;
  match.banner = {
    title: result.team ? `${result.team === "you" ? "YOU" : "MARA"} SCORE ${result.points}` : "BLANK END",
    sub: match.message,
  };
}
function nextEndOrMatch() {
  match.banner = null;
  match.end++;
  const winner = matchWinner(match);
  if (winner) {
    match.phase = "matchdone";
    match.banner = winner === "you"
      ? { title: "MATCH WON 🏆", sub: `${CLUB_LADDER[match.clubIndex].club} beaten ${match.score.you} — ${match.score.mara}. Press N for the next club.` }
      : { title: "MARA TAKES IT", sub: `Final ${match.score.you} — ${match.score.mara}. Press R for a rematch on this ice.` };
    return;
  }
  match.stones = []; match.thrown = { you: 0, mara: 0 };
  match.brushTrail = makeBrushTrail();
  match.turn = otherTeam(match.hammer);
  match.message = `End ${match.end}. ${match.hammer === "you" ? "Hammer is yours — force her to one." : "Mara has the hammer. Steal if you can."}`;
  if (match.turn === "you") match.phase = "aim";
  else { match.phase = "mara"; phaseTimer = 1.3; }
}
function resetMatch(clubIndex) {
  match = newMatch(Math.min(clubIndex, CLUB_LADDER.length - 1));
  match.brushTrail = makeBrushTrail();
  match.phase = "mara"; phaseTimer = 1.2;
  match.message = `${CLUB_LADDER[match.clubIndex].club}. You have the hammer in the first end.`;
}

canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * 1280 / r.width;
  mouse.y = (e.clientY - r.top) * 720 / r.height;
  if (match.phase === "aim")
    aim.angle = Math.max(-0.22, Math.min(0.22, Math.atan2(mouse.y - HACK.y, Math.max(60, mouse.x - HACK.x))));
});
canvas.addEventListener("mousedown", () => { mouseDown = true; if (match.phase === "aim") playerThrow(); });
addEventListener("mouseup", () => { mouseDown = false; });
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  aim.speed = Math.max(214, Math.min(505, aim.speed - Math.sign(e.deltaY) * 7));
}, { passive: false });
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === " ") { e.preventDefault(); if (!spaceDown && match.phase === "aim") playerThrow(); spaceDown = true; }
  if (k === "q") aim.spin = Math.max(-1, aim.spin - 0.25);
  if (k === "e") aim.spin = Math.min(1, aim.spin + 0.25);
  if (k === "w") aim.speed = Math.min(505, aim.speed + 7);
  if (k === "s") aim.speed = Math.max(214, aim.speed - 7);
  if (k === "h") helpOpen = !helpOpen;
  if (k === "m") toggleMute();
  if (k === "f") fastForward = !fastForward;
  if (k === "r" && match.phase === "matchdone") resetMatch(match.clubIndex);
  if (k === "n" && match.phase === "matchdone") resetMatch(match.clubIndex + 1);
  const preset = SHOT_CALLS.find((c) => c.key === k);
  if (preset && match.phase === "aim") {
    aim.call = preset.call; aim.speed = preset.speed;
    const target = bestStoneOf(match.stones, "mara");
    if ((preset.call === "TAKEOUT" || preset.call === "FREEZE") && target)
      aim.angle = aimAngleForTarget(
        preset.call === "FREEZE" ? { x: target.x - 27, y: target.y } : target, aim.speed, aim.spin);
    else if (preset.call === "GUARD")
      aim.angle = aimAngleForTarget({ x: HOUSE.x - 172, y: HOUSE.y }, aim.speed, aim.spin);
    else aim.angle = aimAngleForTarget({ x: HOUSE.x, y: HOUSE.y }, aim.speed, aim.spin);
  }
});
addEventListener("keyup", (e) => { if (e.key === " ") spaceDown = false; });

function update(dt) {
  time += dt;
  if (match.flash) match.flash.age += dt;
  if (match.staged) return;
  if (match.phase === "mara") { phaseTimer -= dt; if (phaseTimer <= 0) maraThrow(); }
  if (match.phase === "enddone") { phaseTimer -= dt; if (phaseTimer <= 0) nextEndOrMatch(); }
  if (match.phase === "slide") {
    const steps = fastForward ? 6 : 3;
    const sweeping = slidingStone && sweepingHelps(slidingStone) &&
      (slidingStone.team === "you" ? (spaceDown || mouseDown) : aiSweeping);
    match.sweepingStone = sweeping ? slidingStone : null;
    brushHiss(!!sweeping);
    for (let i = 0; i < steps; i++) {
      const hit = stepAllStones(match.stones, dt / steps, sweeping ? slidingStone : null);
      if (hit > 20) {
        stoneClack(hit);
        match.flash = { x: slidingStone.x, y: slidingStone.y, age: 0 };
      }
    }
    if (sweeping) layBrushStroke(match.brushTrail, slidingStone, time);
    if (slidingStone) match.lastShotTrail.push({ x: slidingStone.x, y: slidingStone.y });
    if (!anyStoneMoving(match.stones)) settleAfterShot();
  }
}
function draw() {
  drawSheetFromAbove(ctx, match.staged ? 2.4 : time);
  drawStoneRack(ctx, stonesLeft(match, "you"), stonesLeft(match, "mara"));
  drawBrushTrail(ctx, match.brushTrail || [], match.staged ? 0.4 : time);
  if (match.lastShotTrail && match.lastShotTrail.length > 2 && match.phase !== "slide") {
    ctx.strokeStyle = "rgba(230,57,70,0.5)"; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]);
    ctx.beginPath();
    match.lastShotTrail.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.stroke(); ctx.setLineDash([]);
  }
  const standing = scoreTheEnd(match.stones);
  const countingSet = new Map(standing.counting.map((s, i) => [s, i + 1]));
  for (const s of match.stones)
    drawStone(ctx, s, { counting: countingSet.get(s), shot: standing.counting[0] === s });
  if (match.sweepingStone)
    drawSweepers(ctx, match.sweepingStone, match.staged ? 1.2 : time, TEAMS[match.sweepingStone.team].handle);
  if (match.phase === "aim") {
    const arc = predictCurlArc(aim.angle, aim.speed, aim.spin);
    drawAimArc(ctx, arc.points, arc.stop);
    drawStone(ctx, makeStone("you", HACK.x, HACK.y), {});
  }
  if (match.flash) drawImpactFlash(ctx, match.flash.x, match.flash.y, match.flash.age);
  drawTitleBar(ctx, match, standingLine(match));
  drawShotPanel(ctx, match, aim, !!match.sweepingStone);
  drawScoreboard(ctx, match);
  if (match.banner && (match.phase === "enddone" || match.phase === "matchdone" || match.staged))
    drawMatchBanner(ctx, match.banner.title, match.banner.sub);
  if (helpOpen) drawHelpOverlay(ctx);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
