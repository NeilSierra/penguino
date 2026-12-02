import { getMuted } from './storage';

let audioCtx: AudioContext | null = null;
let masterBus: GainNode | null = null;

function getAudioBus(): { ctx: AudioContext; destination: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  if (getMuted()) return null;

  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(1.65, audioCtx.currentTime);

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-10, audioCtx.currentTime);
    compressor.knee.setValueAtTime(12, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.15, audioCtx.currentTime);

    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);
    masterBus = masterGain;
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
    attack = 0.006,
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

export function playClick() {
  // Tactile pop with warm sub-tap and bright transient
  playTone(220, 0.025, { type: 'sine', gain: 0.14, endFreq: 120, attack: 0.002 });
  playTone(520, 0.04, { type: 'sine', gain: 0.18, endFreq: 840, attack: 0.002 });
  playTone(1240, 0.022, { type: 'triangle', delay: 0.004, gain: 0.09, attack: 0.002 });
}

export function playCorrect() {
  // Bright, rewarding rising chime with warm body & stereo shimmer
  playTone(392.0, 0.14, { type: 'sine', delay: 0, gain: 0.16 });
  playTone(783.99, 0.11, { type: 'triangle', delay: 0, gain: 0.24, pan: -0.2 });
  playTone(987.77, 0.11, { type: 'triangle', delay: 0.055, gain: 0.26, pan: 0.15 });
  playTone(1174.66, 0.22, { type: 'triangle', delay: 0.11, gain: 0.28, pan: 0 });
  playTone(1567.98, 0.26, { type: 'sine', delay: 0.13, gain: 0.15, pan: 0.25 });
}

export function playStreak() {
  // Energetic combo arpeggio with wide stereo sparkle and bass punch
  playTone(261.63, 0.22, { type: 'sine', delay: 0, gain: 0.18 });
  playTone(523.25, 0.09, { type: 'triangle', delay: 0, gain: 0.22, pan: -0.3 });
  playTone(659.25, 0.09, { type: 'triangle', delay: 0.05, gain: 0.24, pan: -0.15 });
  playTone(783.99, 0.09, { type: 'triangle', delay: 0.1, gain: 0.25, pan: 0 });
  playTone(987.77, 0.11, { type: 'triangle', delay: 0.15, gain: 0.26, pan: 0.15 });
  playTone(1046.5, 0.28, { type: 'triangle', delay: 0.2, gain: 0.3, pan: 0 });
  playTone(1567.98, 0.3, { type: 'sine', delay: 0.23, gain: 0.16, pan: -0.25 });
  playTone(2093.0, 0.28, { type: 'sine', delay: 0.27, gain: 0.12, pan: 0.25 });
}

export function playWrong() {
  // Full, warm 2-note "uh-oh" bonk with soft sub-octave body
  playTone(130, 0.12, { type: 'sine', delay: 0, gain: 0.18, endFreq: 105 });
  playTone(260, 0.12, { type: 'triangle', delay: 0, gain: 0.24, endFreq: 205 });
  playTone(92.5, 0.22, { type: 'sine', delay: 0.09, gain: 0.2, endFreq: 68 });
  playTone(185, 0.22, { type: 'triangle', delay: 0.09, gain: 0.26, endFreq: 132 });
}

export function playLifeLost() {
  // Dramatic 3-note heart drop with low-end resonance
  playTone(440.0, 0.11, { type: 'triangle', delay: 0, gain: 0.24, endFreq: 392.0, pan: -0.15 });
  playTone(349.23, 0.12, { type: 'triangle', delay: 0.09, gain: 0.24, endFreq: 311.13, pan: 0.15 });
  playTone(110.0, 0.28, { type: 'sine', delay: 0.18, gain: 0.2, endFreq: 87.31 });
  playTone(220.0, 0.28, { type: 'triangle', delay: 0.18, gain: 0.26, endFreq: 174.61 });
}

export function playPass() {
  // Celebratory victory fanfare + wide resolving major chord + sparkle
  playTone(261.63, 0.3, { type: 'sine', delay: 0, gain: 0.18 });
  playTone(523.25, 0.11, { type: 'triangle', delay: 0, gain: 0.24, pan: -0.25 });
  playTone(659.25, 0.11, { type: 'triangle', delay: 0.08, gain: 0.24, pan: 0 });
  playTone(783.99, 0.11, { type: 'triangle', delay: 0.16, gain: 0.26, pan: 0.25 });
  // Final chord (C4 bass + C5 + E5 + G5 + C6)
  playTone(261.63, 0.48, { type: 'sine', delay: 0.26, gain: 0.2 });
  playTone(523.25, 0.45, { type: 'triangle', delay: 0.26, gain: 0.18, pan: -0.35 });
  playTone(659.25, 0.45, { type: 'triangle', delay: 0.26, gain: 0.18, pan: 0.35 });
  playTone(783.99, 0.45, { type: 'triangle', delay: 0.26, gain: 0.2, pan: -0.15 });
  playTone(1046.5, 0.48, { type: 'triangle', delay: 0.26, gain: 0.26, pan: 0 });
  // Top sparkle
  playTone(1567.98, 0.28, { type: 'sine', delay: 0.34, gain: 0.14, pan: -0.3 });
  playTone(2093.0, 0.34, { type: 'sine', delay: 0.4, gain: 0.12, pan: 0.3 });
}

export function playFail() {
  // Warm, encouraging descending cadence
  playTone(196.0, 0.16, { type: 'sine', delay: 0, gain: 0.16 });
  playTone(392.0, 0.15, { type: 'triangle', delay: 0, gain: 0.22, pan: -0.15 });
  playTone(349.23, 0.15, { type: 'triangle', delay: 0.12, gain: 0.22, pan: 0.15 });
  playTone(311.13, 0.17, { type: 'triangle', delay: 0.24, gain: 0.22, pan: -0.1 });
  playTone(130.81, 0.34, { type: 'sine', delay: 0.36, gain: 0.2 });
  playTone(261.63, 0.34, { type: 'sine', delay: 0.36, gain: 0.24 });
}
