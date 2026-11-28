import { getMuted } from './storage';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (getMuted()) return null;

  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }

  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }

  return audioCtx;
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
  } = {}
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const {
    type = 'sine',
    delay = 0,
    gain = 0.14,
    endFreq,
    attack = 0.008,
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

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playClick() {
  // Snappy tactile pop
  playTone(480, 0.035, { type: 'sine', gain: 0.08, endFreq: 760, attack: 0.003 });
  playTone(1100, 0.02, { type: 'triangle', delay: 0.005, gain: 0.035, attack: 0.002 });
}

export function playCorrect() {
  // Bright, rewarding rising chime with octave shimmer (G5 -> B5 -> D6 + G6 sparkle)
  playTone(783.99, 0.09, { type: 'triangle', delay: 0, gain: 0.13 });
  playTone(987.77, 0.09, { type: 'triangle', delay: 0.055, gain: 0.14 });
  playTone(1174.66, 0.18, { type: 'triangle', delay: 0.11, gain: 0.16 });
  playTone(1567.98, 0.22, { type: 'sine', delay: 0.13, gain: 0.07 });
}

export function playStreak() {
  // Energetic combo arpeggio with sparkling harmonic finish
  playTone(523.25, 0.08, { type: 'triangle', delay: 0, gain: 0.12 });
  playTone(659.25, 0.08, { type: 'triangle', delay: 0.05, gain: 0.13 });
  playTone(783.99, 0.08, { type: 'triangle', delay: 0.1, gain: 0.14 });
  playTone(987.77, 0.09, { type: 'triangle', delay: 0.15, gain: 0.15 });
  playTone(1046.5, 0.24, { type: 'triangle', delay: 0.2, gain: 0.17 });
  playTone(1567.98, 0.26, { type: 'sine', delay: 0.23, gain: 0.08 });
  playTone(2093.0, 0.24, { type: 'sine', delay: 0.27, gain: 0.05 });
}

export function playWrong() {
  // Playful 2-note "uh-oh" bonk (warm, not harsh)
  playTone(260, 0.11, { type: 'triangle', delay: 0, gain: 0.14, endFreq: 210 });
  playTone(185, 0.2, { type: 'triangle', delay: 0.09, gain: 0.15, endFreq: 135 });
}

export function playLifeLost() {
  // Dramatic 3-note heart drop
  playTone(440.0, 0.1, { type: 'triangle', delay: 0, gain: 0.14, endFreq: 392.0 });
  playTone(349.23, 0.11, { type: 'triangle', delay: 0.09, gain: 0.14, endFreq: 311.13 });
  playTone(220.0, 0.25, { type: 'triangle', delay: 0.18, gain: 0.16, endFreq: 174.61 });
}

export function playPass() {
  // Celebratory victory fanfare + resolving major chord + sparkle
  playTone(523.25, 0.1, { type: 'triangle', delay: 0, gain: 0.14 });
  playTone(659.25, 0.1, { type: 'triangle', delay: 0.08, gain: 0.14 });
  playTone(783.99, 0.1, { type: 'triangle', delay: 0.16, gain: 0.15 });
  // Final chord (C5 + E5 + G5 + C6)
  playTone(523.25, 0.42, { type: 'triangle', delay: 0.26, gain: 0.1 });
  playTone(659.25, 0.42, { type: 'triangle', delay: 0.26, gain: 0.1 });
  playTone(783.99, 0.42, { type: 'triangle', delay: 0.26, gain: 0.11 });
  playTone(1046.5, 0.45, { type: 'triangle', delay: 0.26, gain: 0.15 });
  // Top sparkle
  playTone(1567.98, 0.24, { type: 'sine', delay: 0.34, gain: 0.06 });
  playTone(2093.0, 0.3, { type: 'sine', delay: 0.4, gain: 0.05 });
}

export function playFail() {
  // Gentle, encouraging descending cadence
  playTone(392.0, 0.14, { type: 'triangle', delay: 0, gain: 0.12 });
  playTone(349.23, 0.14, { type: 'triangle', delay: 0.12, gain: 0.12 });
  playTone(311.13, 0.16, { type: 'triangle', delay: 0.24, gain: 0.12 });
  playTone(261.63, 0.3, { type: 'sine', delay: 0.36, gain: 0.13 });
}
