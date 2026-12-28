// Sweeping: two sweepers work the ice in front of a moving stone. The brush
// trail they leave is the visible record — a polished, lighter ribbon of ice
// that bends the stone's line straight and carries it farther.
export function makeBrushTrail() { return []; }
export function layBrushStroke(trail, stone, time) {
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 5) return;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  trail.push({
    x: stone.x + ux * 30, y: stone.y + uy * 30,
    px: -uy, py: ux, born: time, side: Math.sin(time * 22) > 0 ? 1 : -1,
  });
  if (trail.length > 420) trail.splice(0, trail.length - 420);
}
export function brushTrailAlpha(stroke, time) {
  return Math.max(0, 0.55 - (time - stroke.born) * 0.09);
}
// Sweeping only helps while the stone is still travelling; a stone crawling
// at walking pace gets almost nothing from the brushes.
export function sweepingHelps(stone) {
  return Math.hypot(stone.vx, stone.vy) > 26;
}
export function drawBrushTrail(ctx, trail, time) {
  if (trail.length < 2) return;
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  // the polished ribbon itself: one continuous swept path
  for (const [width, colour] of [[34, "rgba(255,255,255,0.30)"], [20, "rgba(255,255,255,0.42)"], [8, "rgba(170,220,245,0.5)"]]) {
    ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.beginPath();
    trail.forEach((st, i) => i ? ctx.lineTo(st.x, st.y) : ctx.moveTo(st.x, st.y));
    ctx.stroke();
  }
  // scrub marks across the ribbon, faint
  for (const st of trail) {
    const a = brushTrailAlpha(st, time);
    if (a <= 0.02) continue;
    ctx.strokeStyle = `rgba(120,180,220,${a * 0.55})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(st.x - st.px * 14, st.y - st.py * 14);
    ctx.lineTo(st.x + st.px * 14, st.y + st.py * 14);
    ctx.stroke();
  }
  ctx.restore();
}
export function drawSweepers(ctx, stone, time, teamColour) {
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 5) return;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  for (const side of [-1, 1]) {
    const bx = stone.x + ux * 34 - uy * side * 20;
    const by = stone.y + uy * 34 + ux * side * 20;
    const scrub = Math.sin(time * 24 + side) * 7;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.atan2(uy, ux));
    // body in the team jacket, leaning into the brush, head and cap on top
    ctx.fillStyle = "rgba(20,50,80,0.25)";
    ctx.beginPath(); ctx.ellipse(-8, side * 17 + 4, 17, 11, 0.4 * side, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = teamColour;
    ctx.beginPath(); ctx.ellipse(-10, side * 16, 17, 11, 0.4 * side, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2d5b8";
    ctx.beginPath(); ctx.arc(-20, side * 19, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#173d5c";
    ctx.beginPath(); ctx.arc(-20, side * 19, 7.5, Math.PI * 0.85, Math.PI * 1.95); ctx.fill();
    ctx.strokeStyle = "#5a4632"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(16, side * 2 + scrub * 0.5); ctx.lineTo(-4, side * 14); ctx.stroke();
    ctx.fillStyle = "#f7f3e8"; // wide brush head scrubbing across the line
    ctx.beginPath(); ctx.roundRect(10, -15 + scrub * 0.7, 14, 30, 4); ctx.fill();
    ctx.strokeStyle = "#173d5c"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = "rgba(90,70,50,0.8)"; ctx.lineWidth = 1.6;
    for (let b = -12; b <= 12; b += 6) {
      ctx.beginPath(); ctx.moveTo(13, b + scrub * 0.7); ctx.lineTo(21, b + scrub * 0.7); ctx.stroke();
    }
    ctx.restore();
  }
}
