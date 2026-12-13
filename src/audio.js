// Tiny synthesized sound effects — no audio files, just oscillators shaped
// into card snaps, ember crackles and bell tolls. Everything is optional:
// the first user gesture unlocks the context, and M toggles mute.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx || muted) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain = 0.08, delay = 0, lowpass = 2400) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.06); },
  select() { tone(880, 0.08, 'triangle', 0.05); tone(1174, 0.1, 'sine', 0.04, null, 0.05); },
  draw() { noiseBurst(0.09, 0.05, 0, 3200); },
  play() { noiseBurst(0.12, 0.09, 0, 1800); tone(392, 0.1, 'triangle', 0.05); },
  hit() { noiseBurst(0.16, 0.14, 0, 900); tone(150, 0.18, 'sawtooth', 0.07, 70); },
  block() { tone(220, 0.14, 'square', 0.045, 180); noiseBurst(0.06, 0.04, 0, 5000); },
  burn() { noiseBurst(0.3, 0.07, 0, 1200); tone(880, 0.22, 'sine', 0.03, 440); },
  hurt() { tone(196, 0.25, 'sawtooth', 0.09, 98); },
  die() { tone(330, 0.5, 'triangle', 0.1, 55); noiseBurst(0.4, 0.06, 0.05, 700); },
  coin() { tone(1320, 0.09, 'sine', 0.06); tone(1760, 0.14, 'sine', 0.06, null, 0.07); },
  power() { tone(523, 0.3, 'sine', 0.07); tone(784, 0.35, 'sine', 0.07, null, 0.1); },
  bell() { tone(174, 1.6, 'sine', 0.14); tone(261, 1.2, 'sine', 0.07, null, 0.02); tone(349, 0.9, 'sine', 0.04, null, 0.04); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.09, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.09, null, i * 0.18)); },
};
