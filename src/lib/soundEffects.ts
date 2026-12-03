import { getMuted, getSoundVolume } from './storage';

let audioCtx: AudioContext | null = null;
let masterBus: GainNode | null = null;

function getMasterGainValue(volumePercent: number): number {
  const clamped = Math.max(0, Math.min(100, volumePercent));
  return 1.65 * (clamped / 100);
}

export function setMasterVolume(volumePercent: number): void {
  if (!audioCtx || !masterBus) return;
  masterBus.gain.setValueAtTime(getMasterGainValue(volumePercent), audioCtx.currentTime);
}

function getAudioBus(): { ctx: AudioContext; destination: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  const volume = getSoundVolume();
  if (getMuted() || volume <= 0) return null;

  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(getMasterGainValue(volume), audioCtx.currentTime);

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-10, audioCtx.currentTime);
    compressor.knee.setValueAtTime(12, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.15, audioCtx.currentTime);

    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);
    masterBus = masterGain;
  } else if (masterBus) {
    masterBus.gain.setValueAtTime(getMasterGainValue(volume), audioCtx.currentTime);
  }

  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }

  return { ctx: audioCtx, destination: masterBus ?? audioCtx.destination };
}

function playTone(
  freq: number,
  duration: number,
  options: {
    type?: OscillatorType;
    delay?: number;
    gain?: number;
    endFreq?: number;
    attack?: number;
    pan?: number;
  } = {}
) {
  const bus = getAudioBus();
  if (!bus) return;
  const { ctx, destination } = bus;

  const {
    type = 'sine',
    delay = 0,
    gain = 0.24,
    endFreq,
    attack = 0.002,
    pan = 0,
  } = options;
  const now = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(gain, now + attack);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  if (pan !== 0 && typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
    osc.connect(gainNode);
    gainNode.connect(panner);
    panner.connect(destination);
  } else {
    osc.connect(gainNode);
    gainNode.connect(destination);
  }

  osc.start(now);
  osc.stop(now + duration + 0.04);
}

/** Bouncy marimba / bell note with 2ms percussive attack and harmonic overtones. */
function playMarimbaNote(
  freq: number,
  duration: number,
  options: {
    delay?: number;
    gain?: number;
    pan?: number;
    endFreq?: number;
    shimmer?: boolean;
  } = {}
) {
  const { delay = 0, gain = 0.24, pan = 0, endFreq, shimmer = false } = options;
  playTone(freq, duration, { type: 'sine', delay, gain, endFreq, attack: 0.002, pan });
  playTone(freq * 2, duration * 0.45, {
    type: 'triangle',
    delay,
    gain: gain * 0.34,
    endFreq: endFreq ? endFreq * 2 : undefined,
    attack: 0.002,
    pan: pan * 0.7,
  });
  if (shimmer) {
    playTone(freq * 3, duration * 0.28, {
      type: 'sine',
      delay: delay + 0.003,
      gain: gain * 0.16,
      attack: 0.002,
      pan: -pan * 0.5,
    });
  }
}

export function playClick() {
  // Crisp wooden marimba tap
  playMarimbaNote(580, 0.048, { gain: 0.18, endFreq: 420 });
}

export function playCorrect() {
  // Bright 2-note rising "ding-DING!" (B5 -> E6) with bell shimmer
  playMarimbaNote(987.77, 0.13, { delay: 0, gain: 0.22, pan: -0.15, shimmer: true });
  playMarimbaNote(1318.51, 0.28, { delay: 0.075, gain: 0.28, pan: 0.15, shimmer: true });
}

export function playStreak() {
  // Ascending major-pentatonic combo cascade (C5 -> E5 -> G5 -> A5 -> C6 -> E6)
  const notes = [523.25, 659.25, 783.99, 880.0, 1046.5, 1318.51];
  notes.forEach((freq, i) => {
    const isLast = i === notes.length - 1;
    playMarimbaNote(freq, isLast ? 0.32 : 0.11, {
      delay: i * 0.048,
      gain: isLast ? 0.28 : 0.2,
      pan: (i / (notes.length - 1)) * 0.5 - 0.25,
      shimmer: i >= 3,
    });
  });
}

export function playWrong() {
  // Playful, soft rubbery 2-note "boop-bop" (E4 -> C4)
  playMarimbaNote(329.63, 0.12, { delay: 0, gain: 0.22, endFreq: 290 });
  playMarimbaNote(261.63, 0.22, { delay: 0.095, gain: 0.24, endFreq: 210 });
}

export function playLifeLost() {
  // Dramatic 3-note heart drop (A4 -> F4 -> C4)
  playMarimbaNote(440.0, 0.12, { delay: 0, gain: 0.22, endFreq: 400, pan: -0.15 });
  playMarimbaNote(349.23, 0.13, { delay: 0.1, gain: 0.22, endFreq: 315, pan: 0.15 });
  playMarimbaNote(261.63, 0.3, { delay: 0.2, gain: 0.25, endFreq: 215 });
}

export function playPass() {
  // Upbeat Duolingo-style victory fanfare + resolving Cmaj9 chord + sparkle
  const fanfare = [
    { freq: 523.25, delay: 0, dur: 0.11, pan: -0.2 },
    { freq: 659.25, delay: 0.08, dur: 0.11, pan: 0 },
    { freq: 783.99, delay: 0.16, dur: 0.11, pan: 0.2 },
  ];
  fanfare.forEach((n) => playMarimbaNote(n.freq, n.dur, { delay: n.delay, gain: 0.22, pan: n.pan }));

  // Resolving Cmaj9 chord
  const chord = [
    { freq: 261.63, pan: 0, gain: 0.18 },
    { freq: 523.25, pan: -0.3, gain: 0.16 },
    { freq: 659.25, pan: 0.3, gain: 0.16 },
    { freq: 783.99, pan: -0.15, gain: 0.16 },
    { freq: 987.77, pan: 0.15, gain: 0.14 },
    { freq: 1174.66, pan: 0, gain: 0.16 },
  ];
  chord.forEach((c) =>
    playMarimbaNote(c.freq, 0.48, { delay: 0.26, gain: c.gain, pan: c.pan, shimmer: true })
  );
  // Top sparkle
  playMarimbaNote(1567.98, 0.28, { delay: 0.35, gain: 0.13, pan: -0.25, shimmer: true });
  playMarimbaNote(2093.0, 0.32, { delay: 0.41, gain: 0.12, pan: 0.25, shimmer: true });
}

export function playFail() {
  // Gentle encouraging cadence (G4 -> F4 -> E4 -> C4)
  playMarimbaNote(392.0, 0.15, { delay: 0, gain: 0.2, pan: -0.15 });
  playMarimbaNote(349.23, 0.15, { delay: 0.12, gain: 0.2, pan: 0.15 });
  playMarimbaNote(329.63, 0.16, { delay: 0.24, gain: 0.2, pan: -0.1 });
  playMarimbaNote(261.63, 0.36, { delay: 0.36, gain: 0.23, shimmer: false });
}
