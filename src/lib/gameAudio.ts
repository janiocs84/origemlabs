/**
 * Procedural chiptune SFX + loop via Web Audio API.
 * No external files required.
 */

type SfxKind =
  | "jump"
  | "point"
  | "slow"
  | "heal"
  | "hurt"
  | "over"
  | "crystal"
  | "laser"
  | "shield"
  | "shoot"
  | "ammo"
  | "ammoPower"
  | "empty";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicTimer: number | null = null;
let enabled = false;
let step = 0;

function ensureCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.07;
    musicGain.connect(master);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function beep(
  freq: number,
  duration: number,
  type: OscillatorType = "square",
  gain = 0.12,
  slideTo?: number,
) {
  const audio = ensureCtx();
  if (!audio || !master || !enabled) return;

  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime);
  if (slideTo != null) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, slideTo),
      audio.currentTime + duration,
    );
  }
  g.gain.setValueAtTime(gain, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
  osc.connect(g);
  g.connect(master);
  osc.start();
  osc.stop(audio.currentTime + duration + 0.02);
}

function noiseBurst(duration: number, gain = 0.08) {
  const audio = ensureCtx();
  if (!audio || !master || !enabled) return;

  const size = Math.floor(audio.sampleRate * duration);
  const buffer = audio.createBuffer(1, size, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);

  const src = audio.createBufferSource();
  const g = audio.createGain();
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  src.buffer = buffer;
  g.gain.value = gain;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start();
}

export function isGameAudioEnabled() {
  return enabled;
}

export function setGameAudioEnabled(next: boolean) {
  enabled = next;
  if (next) {
    ensureCtx();
    startMusic();
  } else {
    stopMusic();
  }
  if (typeof window !== "undefined") {
    window.localStorage.setItem("origem-potion-sfx", next ? "1" : "0");
  }
}

export function loadGameAudioPreference() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem("origem-potion-sfx") === "1";
}

export function playSfx(kind: SfxKind) {
  if (!enabled) return;
  switch (kind) {
    case "jump":
      beep(420, 0.08, "square", 0.09, 680);
      break;
    case "point":
      beep(660, 0.06, "triangle", 0.1);
      setTimeout(() => beep(990, 0.08, "triangle", 0.08), 40);
      break;
    case "slow":
      beep(280, 0.18, "sawtooth", 0.07, 120);
      noiseBurst(0.12, 0.05);
      break;
    case "heal":
      beep(520, 0.07, "sine", 0.09);
      setTimeout(() => beep(780, 0.08, "sine", 0.08), 55);
      setTimeout(() => beep(1040, 0.12, "sine", 0.07), 110);
      break;
    case "hurt":
      beep(180, 0.14, "sawtooth", 0.11, 70);
      noiseBurst(0.1, 0.09);
      break;
    case "over":
      beep(240, 0.12, "square", 0.1, 100);
      setTimeout(() => beep(160, 0.2, "square", 0.08, 60), 90);
      break;
    case "crystal":
      beep(740, 0.07, "sine", 0.1);
      setTimeout(() => beep(980, 0.09, "sine", 0.09), 50);
      setTimeout(() => beep(1240, 0.12, "triangle", 0.08), 100);
      break;
    case "laser":
      noiseBurst(0.16, 0.1);
      beep(880, 0.12, "sawtooth", 0.08, 220);
      break;
    case "shield":
      beep(360, 0.1, "triangle", 0.1);
      setTimeout(() => beep(540, 0.14, "triangle", 0.09), 60);
      setTimeout(() => beep(720, 0.18, "sine", 0.07), 120);
      break;
    case "shoot":
      noiseBurst(0.05, 0.07);
      beep(520, 0.05, "square", 0.1, 180);
      break;
    case "ammo":
      beep(400, 0.05, "triangle", 0.09);
      setTimeout(() => beep(560, 0.07, "triangle", 0.08), 40);
      break;
    case "ammoPower":
      beep(480, 0.06, "square", 0.1);
      setTimeout(() => beep(720, 0.08, "triangle", 0.09), 45);
      setTimeout(() => beep(960, 0.1, "sine", 0.08), 90);
      break;
    case "empty":
      beep(140, 0.05, "square", 0.05);
      break;
  }
}

const MELODY = [262, 311, 349, 392, 349, 311, 262, 233];

function scheduleMusicStep() {
  const audio = ensureCtx();
  if (!audio || !musicGain || !enabled) return;

  const freq = MELODY[step % MELODY.length];
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.5, audio.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.22);
  osc.connect(g);
  g.connect(musicGain);
  osc.start();
  osc.stop(audio.currentTime + 0.25);
  step += 1;
}

export function startMusic() {
  stopMusic();
  if (!enabled) return;
  ensureCtx();
  step = 0;
  scheduleMusicStep();
  musicTimer = window.setInterval(scheduleMusicStep, 280);
}

export function stopMusic() {
  if (musicTimer != null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
