// The rink from above: pebbled ice, painted house rings, hog and tee lines,
// lantern-lit boards, and granite stones with coloured handles.
import { SHEET, HOUSE, HACK, HOG_LINE_X, BACK_LINE_X, STONE_R, TEAMS, CENTRE_Y } from "./sheet-geometry.js";

function pebbleSpeckles(ctx) {
  let seed = 1234567;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 900; i++) {
    const x = SHEET.x + rnd() * SHEET.w, y = SHEET.y + rnd() * SHEET.h;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  ctx.fillStyle = "rgba(120,170,205,0.35)";
  for (let i = 0; i < 500; i++) {
    const x = SHEET.x + rnd() * SHEET.w, y = SHEET.y + rnd() * SHEET.h;
    ctx.fillRect(x, y, 1.4, 1.4);
  }
}
export function drawSheetFromAbove(ctx, time) {
  const ice = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  ice.addColorStop(0, "#dceef7"); ice.addColorStop(0.55, "#cfe7f4"); ice.addColorStop(1, "#e8f4fa");
  ctx.fillStyle = "#0a1c2c"; ctx.fillRect(0, 0, 1280, 720);
  // boards with warm lanterns — an outdoor sheet at dusk on the equator
  ctx.fillStyle = "#123650";
  ctx.roundRect(SHEET.x - 16, SHEET.y - 16, SHEET.w + 32, SHEET.h + 32, 14); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = SHEET.x - 8 + i * ((SHEET.w + 16) / 25);
    const glow = 0.55 + 0.25 * Math.sin(time * 2 + i * 1.7);
    ctx.fillStyle = `rgba(255,190,90,${glow})`;
    ctx.beginPath(); ctx.arc(x, SHEET.y - 9, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, SHEET.y + SHEET.h + 9, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = ice;
  ctx.roundRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 8); ctx.fill();
  pebbleSpeckles(ctx);
  // club crest painted under the ice at centre sheet, equator line through it
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = "#2e6fb7"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(500, CENTRE_Y, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(500, CENTRE_Y, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#d63a3a";
  ctx.beginPath(); ctx.arc(500, CENTRE_Y, 17, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = "#2e6fb7"; ctx.font = "900 25px system-ui,sans-serif"; ctx.textAlign = "center";
  ctx.fillText("EQUATOR ICE", 500, CENTRE_Y - 96);
  ctx.font = "700 14px system-ui,sans-serif";
  ctx.fillText("0° 00′ — CURLING AT THE EQUATOR", 500, CENTRE_Y + 112);
  ctx.restore();
  // centre line, hog line, tee line, back line
  ctx.strokeStyle = "rgba(70,130,180,0.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(SHEET.x, CENTRE_Y); ctx.lineTo(SHEET.x + SHEET.w, CENTRE_Y); ctx.stroke();
  ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(HOG_LINE_X, SHEET.y + 6); ctx.lineTo(HOG_LINE_X, SHEET.y + SHEET.h - 6); ctx.stroke();
  ctx.strokeStyle = "rgba(70,130,180,0.7)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(HOUSE.x, SHEET.y + 6); ctx.lineTo(HOUSE.x, SHEET.y + SHEET.h - 6); ctx.stroke();
  ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(BACK_LINE_X, SHEET.y + 6); ctx.lineTo(BACK_LINE_X, SHEET.y + SHEET.h - 6); ctx.stroke();
  ctx.fillStyle = "rgba(30,70,105,0.75)";
  ctx.font = "700 13px system-ui,sans-serif"; ctx.textAlign = "center";
  ctx.fillText("HOG LINE", HOG_LINE_X, SHEET.y + 24);
  ctx.textAlign = "right";
  ctx.fillText("BACK LINE", BACK_LINE_X - 8, SHEET.y + 24);
  ctx.textAlign = "center";
  ctx.fillText("TEE LINE", HOUSE.x, SHEET.y + SHEET.h - 12);
  drawHouseRings(ctx);
  // hack
  ctx.fillStyle = "#33424f";
  ctx.roundRect(HACK.x - 16, HACK.y - 26, 10, 18, 3); ctx.fill();
  ctx.roundRect(HACK.x - 16, HACK.y + 8, 10, 18, 3); ctx.fill();
  ctx.fillStyle = "rgba(30,70,105,0.8)";
  ctx.fillText("HACK", HACK.x - 4, HACK.y - 40);
}
export function drawHouseRings(ctx) {
  const rings = [
    [HOUSE.r12, "#2e6fb7"], [HOUSE.r8, "#f4f9fc"], [HOUSE.r4, "#d63a3a"], [HOUSE.button, "#f4f9fc"],
  ];
  for (const [r, colour] of rings) {
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(20,50,80,0.35)"; ctx.lineWidth = 1.5;
  for (const [r] of rings) { ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = "#123650";
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 3.5, 0, Math.PI * 2); ctx.fill();
}
export function drawStone(ctx, stone, opts = {}) {
  const team = TEAMS[stone.team];
  ctx.save();
  ctx.translate(stone.x, stone.y);
  ctx.fillStyle = "rgba(20,50,80,0.28)";
  ctx.beginPath(); ctx.ellipse(3, 5, STONE_R, STONE_R * 0.92, 0, 0, Math.PI * 2); ctx.fill();
  const granite = ctx.createRadialGradient(-5, -6, 3, 0, 0, STONE_R);
  granite.addColorStop(0, "#9aa7b1"); granite.addColorStop(0.7, "#6d7a85"); granite.addColorStop(1, "#4c5862");
  ctx.fillStyle = granite;
  ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(30,40,50,0.6)"; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.rotate(stone.angle || 0);
  ctx.fillStyle = team.handle;
  ctx.beginPath(); ctx.roundRect(-11, -4.5, 22, 9, 4.5); ctx.fill();
  ctx.fillStyle = team.handleDark;
  ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (opts.counting) {
    ctx.strokeStyle = "#ffd94d"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_R + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#123650";
    ctx.beginPath(); ctx.arc(stone.x + STONE_R + 4, stone.y - STONE_R - 4, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd94d"; ctx.font = "800 13px system-ui,sans-serif"; ctx.textAlign = "center";
    ctx.fillText(String(opts.counting), stone.x + STONE_R + 4, stone.y - STONE_R + 1);
  }
  if (opts.shot && !opts.counting) {
    ctx.fillStyle = "#123650"; ctx.font = "800 12px system-ui,sans-serif"; ctx.textAlign = "center";
    ctx.fillText("SHOT", stone.x, stone.y - STONE_R - 10);
  }
}
export function drawAimArc(ctx, points, stop) {
  ctx.save();
  ctx.fillStyle = "rgba(18,54,80,0.85)";
  points.forEach((p, i) => {
    if (i % 2) return;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = "#e63946"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(stop.x, stop.y, STONE_R, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(stop.x - 8, stop.y); ctx.lineTo(stop.x + 8, stop.y);
  ctx.moveTo(stop.x, stop.y - 8); ctx.lineTo(stop.x, stop.y + 8);
  ctx.stroke();
  ctx.restore();
}
// Stones still to throw, racked behind the hack like a real sheet.
export function drawStoneRack(ctx, leftYou, leftMara) {
  const rack = (left, team, y) => {
    for (let i = 0; i < left; i++)
      drawStone(ctx, { team, x: 96 + i * 31, y, angle: 0.3 }, {});
  };
  rack(leftYou, "you", SHEET.y + 42);
  rack(leftMara, "mara", SHEET.y + SHEET.h - 42);
  ctx.fillStyle = "rgba(30,70,105,0.8)";
  ctx.font = "700 12px system-ui,sans-serif"; ctx.textAlign = "left";
  ctx.fillText("YOUR STONES", 82, SHEET.y + 16);
  ctx.fillText("MARA'S STONES", 82, SHEET.y + SHEET.h - 68);
}
export function drawImpactFlash(ctx, x, y, age) {
  if (age > 0.35) return;
  ctx.save();
  ctx.strokeStyle = `rgba(255,217,77,${1 - age / 0.35})`;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 18 + age * 130, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
