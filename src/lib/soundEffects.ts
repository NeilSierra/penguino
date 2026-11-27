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
  } = {}
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const { type = 'sine', delay = 0, gain = 0.14, endFreq } = options;
  const now = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick() {
  playTone(600, 0.025, { type: 'sine', gain: 0.08 });
}

export function playCorrect() {
  // Ascending major triad chime: C5 -> E5 -> G5
  playTone(523.25, 0.11, { type: 'triangle', delay: 0, gain: 0.14 });
  playTone(659.25, 0.11, { type: 'triangle', delay: 0.07, gain: 0.14 });
  playTone(783.99, 0.18, { type: 'triangle', delay: 0.14, gain: 0.16 });
}

export function playStreak() {
  // Brighter harmonic arpeggio: C5 -> E5 -> G5 -> C6
  playTone(523.25, 0.09, { type: 'triangle', delay: 0, gain: 0.14 });
  playTone(659.25, 0.09, { type: 'triangle', delay: 0.06, gain: 0.14 });
  playTone(783.99, 0.09, { type: 'triangle', delay: 0.12, gain: 0.15 });
  playTone(1046.5, 0.24, { type: 'sine', delay: 0.18, gain: 0.18 });
}

export function playWrong() {
  // Short low buzz: 180Hz -> 130Hz
  playTone(180, 0.22, { type: 'sawtooth', gain: 0.1, endFreq: 130 });
}

export function playLifeLost() {
  // Descending 2-note drop
  playTone(349.23, 0.12, { type: 'triangle', delay: 0, gain: 0.15 });
  playTone(220.0, 0.24, { type: 'triangle', delay: 0.1, gain: 0.16 });
}

export function playPass() {
  // Celebratory 4-note fanfare
  playTone(523.25, 0.12, { type: 'triangle', delay: 0, gain: 0.16 });
  playTone(659.25, 0.12, { type: 'triangle', delay: 0.1, gain: 0.16 });
  playTone(783.99, 0.12, { type: 'triangle', delay: 0.2, gain: 0.16 });
  playTone(1046.5, 0.35, { type: 'triangle', delay: 0.3, gain: 0.2 });
}

export function playFail() {
  // Gentle descending minor cadence
  playTone(392.0, 0.16, { type: 'sine', delay: 0, gain: 0.13 });
  playTone(349.23, 0.16, { type: 'sine', delay: 0.14, gain: 0.13 });
  playTone(311.13, 0.28, { type: 'sine', delay: 0.28, gain: 0.14 });
}
