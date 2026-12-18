// Synthesised WebAudio sounds — no audio files, no network.
let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* sound is decoration; never break the duel */ }
}

export const sfx = {
  play: () => { tone(520, 0.12, "triangle", 0.09, 240); },
  spell: () => { tone(880, 0.22, "sine", 0.09, -420); tone(1320, 0.16, "sine", 0.05, -300); },
  hit: () => { tone(150, 0.16, "square", 0.07, -70); },
  hurt: () => { tone(220, 0.2, "sawtooth", 0.05, -110); },
  draw: () => { tone(660, 0.07, "triangle", 0.04, 120); },
  turn: () => { tone(440, 0.12, "triangle", 0.06); setTimeout(() => tone(660, 0.14, "triangle", 0.06), 110); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.09), i * 140)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, "triangle", 0.09), i * 170)),
};
