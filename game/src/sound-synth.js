// Sound, synthesised: granite clack scaled by closing speed, brush hiss while
// sweeping, a low rumble under a travelling stone. No audio files, no network.
let ctx = null, hissGain = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 2600;
    hissGain = ctx.createGain(); hissGain.gain.value = 0;
    src.connect(filter).connect(hissGain).connect(ctx.destination);
    src.start();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function stoneClack(closingSpeed) {
  if (muted || closingSpeed < 18) return;
  const ac = audio(), t = ac.currentTime;
  const osc = ac.createOscillator(), gain = ac.createGain();
  osc.type = "triangle"; osc.frequency.setValueAtTime(1900, t);
  osc.frequency.exponentialRampToValueAtTime(700, t + 0.09);
  gain.gain.setValueAtTime(Math.min(0.5, closingSpeed / 700), t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  osc.connect(gain).connect(ac.destination); osc.start(t); osc.stop(t + 0.15);
}
export function brushHiss(on) {
  if (!ctx || !hissGain) return;
  hissGain.gain.setTargetAtTime(on && !muted ? 0.055 : 0, ctx.currentTime, 0.05);
}
export function releaseRumble() {
  if (muted) return;
  const ac = audio(), t = ac.currentTime;
  const osc = ac.createOscillator(), gain = ac.createGain();
  osc.type = "sine"; osc.frequency.setValueAtTime(72, t);
  osc.frequency.exponentialRampToValueAtTime(46, t + 1.4);
  gain.gain.setValueAtTime(0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
  osc.connect(gain).connect(ac.destination); osc.start(t); osc.stop(t + 1.6);
}
