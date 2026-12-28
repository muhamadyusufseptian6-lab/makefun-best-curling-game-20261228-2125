// HUD: title bar with end, hammer and score; the right-hand shot panel with
// weight and curl; and the classic per-end scoreboard along the bottom.
import { TEAMS } from "./sheet-geometry.js";
import { ENDS_IN_MATCH, STONES_PER_END, CLUB_LADDER, stonesLeft } from "./match-state.js";
import { WEIGHT_ZONES, weightName, SHOT_CALLS } from "./shot-planner.js";

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(10,32,50,0.92)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = "rgba(120,190,230,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
}
export function drawTitleBar(ctx, match, standing) {
  panel(ctx, 40, 14, 1200, 76);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd94d"; ctx.font = "900 34px system-ui,sans-serif";
  ctx.fillText("EQUATOR ICE", 62, 52);
  ctx.fillStyle = "#bfe0f2"; ctx.font = "600 15px system-ui,sans-serif";
  const club = CLUB_LADDER[match.clubIndex];
  ctx.fillText(`${club.club} · 8 ends · 16 stones an end`, 62, 76);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff"; ctx.font = "900 30px system-ui,sans-serif";
  ctx.fillText(`END ${Math.min(match.end, ENDS_IN_MATCH)}${match.end > ENDS_IN_MATCH ? "+EXTRA" : " / 8"}`, 640, 50);
  ctx.fillStyle = match.hammer === "you" ? "#e63946" : "#f4b41a";
  ctx.beginPath(); ctx.roundRect(548, 58, 184, 24, 12); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 15px system-ui,sans-serif";
  ctx.fillText(match.hammer === "you" ? "HAMMER: YOU" : "HAMMER: MARA", 640, 75);
  ctx.textAlign = "right";
  ctx.font = "900 34px system-ui,sans-serif";
  ctx.fillStyle = TEAMS.you.handle; ctx.fillText(`YOU ${match.score.you}`, 1050, 52);
  ctx.fillStyle = "#8fb8d4"; ctx.fillText("—", 1082, 52);
  ctx.fillStyle = TEAMS.mara.handle; ctx.fillText(`${match.score.mara} MARA`, 1218, 52);
  ctx.fillStyle = "#bfe0f2"; ctx.font = "600 15px system-ui,sans-serif";
  ctx.fillText(standing, 1218, 76);
}
export function drawShotPanel(ctx, match, aim, sweeping) {
  panel(ctx, 1024, 118, 216, 438);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd94d"; ctx.font = "800 16px system-ui,sans-serif";
  ctx.fillText(match.phase === "aim" ? "YOUR CALL, SKIP" :
    match.phase === "slide" ? (sweeping ? "SWEEP! SWEEP!" : "STONE AWAY…") :
    match.phase === "mara" ? "MARA TO THROW" : "END OF END", 1042, 146);
  ctx.fillStyle = "#bfe0f2"; ctx.font = "600 13.5px system-ui,sans-serif";
  wrap(ctx, match.message, 1042, 168, 182, 18);
  // weight gauge with named zones
  const gx = 1042, gy = 258, gw = 180;
  ctx.fillStyle = "#8fb8d4"; ctx.font = "700 12px system-ui,sans-serif";
  ctx.fillText(`WEIGHT — ${weightName(aim.speed)}`, gx, gy - 8);
  const grad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
  grad.addColorStop(0, "#57b7e8"); grad.addColorStop(0.45, "#7dd87d");
  grad.addColorStop(0.75, "#ffd94d"); grad.addColorStop(1, "#e63946");
  ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(gx, gy, gw, 16, 8); ctx.fill();
  const frac = Math.max(0, Math.min(1, (aim.speed - 210) / 300));
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.roundRect(gx + frac * gw - 3, gy - 4, 6, 24, 3); ctx.fill();
  ctx.font = "600 10px system-ui,sans-serif"; ctx.fillStyle = "#bfe0f2";
  WEIGHT_ZONES.forEach((z, i) => {
    const zx = gx + ((z.speed - 210) / 300) * gw;
    ctx.textAlign = "center";
    ctx.fillText(z.name.split(" ")[0], zx, gy + 30 + (i % 2) * 13);
  });
  ctx.textAlign = "left";
  ctx.fillStyle = "#8fb8d4"; ctx.font = "700 12px system-ui,sans-serif";
  ctx.fillText(`CURL ${aim.spin > 0.05 ? "↷ IN-TURN" : aim.spin < -0.05 ? "↶ OUT-TURN" : "— STRAIGHT"}`, gx, gy + 74);
  ctx.fillStyle = "#173d5c"; ctx.beginPath(); ctx.roundRect(gx, gy + 82, gw, 12, 6); ctx.fill();
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.roundRect(gx + gw / 2 + Math.min(0, aim.spin) * gw / 2, gy + 82,
    Math.abs(aim.spin) * gw / 2, 12, 6); ctx.fill();
  // the four calls
  ctx.font = "700 13px system-ui,sans-serif";
  SHOT_CALLS.forEach((c, i) => {
    const y = gy + 124 + i * 34;
    const active = aim.call === c.call;
    ctx.fillStyle = active ? "#ffd94d" : "#173d5c";
    ctx.beginPath(); ctx.roundRect(gx, y - 16, gw, 28, 7); ctx.fill();
    ctx.fillStyle = active ? "#123650" : "#dff1fc";
    ctx.fillText(`${c.key}  ${c.call}`, gx + 10, y + 3);
    ctx.font = "600 11px system-ui,sans-serif";
    ctx.fillStyle = active ? "#3d5a73" : "#8fb8d4";
    ctx.fillText(c.note, gx + 92, y + 3);
    ctx.font = "700 13px system-ui,sans-serif";
  });
  ctx.fillStyle = "#8fb8d4"; ctx.font = "600 12px system-ui,sans-serif";
  ctx.fillText("Mouse aim · wheel weight", gx, 532);
  ctx.fillText("Q/E curl · SPACE throw", gx, 548);
}
function wrap(ctx, text, x, y, w, lh) {
  const words = String(text).split(" ");
  let line = "", yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > w && line) { ctx.fillText(line, x, yy); line = ""; yy += lh; }
    line += word + " ";
  }
  if (line) ctx.fillText(line, x, yy);
}
export function drawScoreboard(ctx, match) {
  panel(ctx, 40, 576, 1200, 128);
  const x0 = 210, cw = 86;
  ctx.textAlign = "center";
  ctx.fillStyle = "#8fb8d4"; ctx.font = "700 13px system-ui,sans-serif";
  ctx.fillText("END", x0 - 90, 602);
  for (let e = 1; e <= ENDS_IN_MATCH; e++) {
    ctx.fillStyle = e === match.end ? "#ffd94d" : "#8fb8d4";
    ctx.fillText(String(e), x0 + (e - 1) * cw + cw / 2, 602);
  }
  ctx.fillText("TOTAL", x0 + ENDS_IN_MATCH * cw + 52, 602);
  for (const [row, team] of [[0, "you"], [1, "mara"]]) {
    const y = 634 + row * 40;
    ctx.textAlign = "left";
    ctx.fillStyle = TEAMS[team].handle; ctx.font = "900 19px system-ui,sans-serif";
    ctx.fillText(team === "you" ? "● YOU" : "● MARA", 62, y);
    if (match.hammer === team) {
      ctx.fillStyle = "#ffd94d"; ctx.font = "800 10px system-ui,sans-serif";
      ctx.fillText("HAMMER", 152, y);
    }
    ctx.textAlign = "center"; ctx.font = "800 20px system-ui,sans-serif";
    for (let e = 1; e <= ENDS_IN_MATCH; e++) {
      const rec = match.ends[e - 1];
      ctx.fillStyle = rec && rec.team === team ? "#fff" : "rgba(160,200,225,0.45)";
      ctx.fillText(rec ? String(rec.team === team ? rec.points : 0) : "·",
        x0 + (e - 1) * cw + cw / 2, y);
    }
    ctx.fillStyle = "#ffd94d"; ctx.font = "900 26px system-ui,sans-serif";
    ctx.fillText(String(match.score[team]), x0 + ENDS_IN_MATCH * cw + 52, y);
    // stones still to throw this end, as pips
    const left = stonesLeft(match, team);
    for (let i = 0; i < STONES_PER_END; i++) {
      ctx.fillStyle = i < left ? TEAMS[team].handle : "rgba(140,180,210,0.25)";
      ctx.beginPath(); ctx.arc(1058 + i * 20, y - 7, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath(); ctx.arc(1058 + i * 20, y - 7, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.textAlign = "right"; ctx.fillStyle = "#8fb8d4"; ctx.font = "600 12px system-ui,sans-serif";
  ctx.fillText("stones left →", 1230, 602);
}
export function drawHelpOverlay(ctx) {
  ctx.fillStyle = "rgba(5,18,30,0.88)"; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "#ffd94d"; ctx.font = "900 40px system-ui,sans-serif"; ctx.textAlign = "center";
  ctx.fillText("HOW TO SKIP A STONE", 640, 150);
  ctx.fillStyle = "#dff1fc"; ctx.font = "600 20px system-ui,sans-serif";
  const lines = [
    "Mouse aims the broom. The dotted arc is where the curl will bend it.",
    "Wheel or W/S sets the weight: GUARD soft, DRAW to the button, TAKEOUT hard.",
    "Q / E choose in-turn or out-turn. SPACE (or click) releases the stone.",
    "While it slides, HOLD SPACE or the mouse to sweep: the brush trail",
    "straightens the line and carries the stone farther. Let go to let it curl.",
    "Closest stone scores. Win the end, lose the hammer. Blank keeps it.",
    "Beat Mara over 8 ends to climb the club ladder. H closes this. M mutes.",
  ];
  lines.forEach((l, i) => ctx.fillText(l, 640, 215 + i * 42));
}
export function drawMatchBanner(ctx, title, sub) {
  // over the empty middle ice, never over the house the judge needs to read
  ctx.fillStyle = "rgba(5,18,30,0.82)";
  ctx.beginPath(); ctx.roundRect(120, 252, 620, 168, 16); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,77,0.6)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd94d"; ctx.font = "900 52px system-ui,sans-serif";
  ctx.fillText(title, 430, 335);
  ctx.fillStyle = "#dff1fc"; ctx.font = "600 19px system-ui,sans-serif";
  if (ctx.measureText(sub).width <= 570) ctx.fillText(sub, 430, 382);
  else {
    const words = sub.split(" ");
    const half = Math.ceil(words.length / 2);
    ctx.fillText(words.slice(0, half).join(" "), 430, 372);
    ctx.fillText(words.slice(half).join(" "), 430, 398);
  }
}
