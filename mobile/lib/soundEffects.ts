import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

type SoundName =
  | 'click'
  | 'correct'
  | 'streak'
  | 'wrong'
  | 'life_lost'
  | 'pass'
  | 'fail'
  | 'complete';

let muted = false;
let volume = 1.0;
let audioModeConfigured = false;

const players: Partial<Record<SoundName, AudioPlayer>> = {};

function ensureAudioMode(): void {
  if (audioModeConfigured) return;
  audioModeConfigured = true;
  void setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
  }).catch(() => {});
}

function getSoundSource(name: SoundName): number {
  switch (name) {
    case 'click':
      return require('../assets/sounds/click.wav');
    case 'correct':
      return require('../assets/sounds/correct.wav');
    case 'streak':
      return require('../assets/sounds/streak.wav');
    case 'wrong':
      return require('../assets/sounds/wrong.wav');
    case 'life_lost':
      return require('../assets/sounds/life_lost.wav');
    case 'pass':
      return require('../assets/sounds/pass.wav');
    case 'fail':
      return require('../assets/sounds/fail.wav');
    case 'complete':
      return require('../assets/sounds/complete.wav');
  }
}

function getPlayer(name: SoundName): AudioPlayer | null {
  try {
    ensureAudioMode();
    if (!players[name]) {
      const player = createAudioPlayer(getSoundSource(name));
      player.volume = volume;
      players[name] = player;
    }
    return players[name] ?? null;
  } catch {
    return null;
  }
}

function playSound(name: SoundName): void {
  if (muted || volume <= 0) return;
  try {
    const player = getPlayer(name);
    if (player) {
      player.volume = volume;
      void player.seekTo(0);
      player.play();
    }
  } catch {
    // Ignore audio playback issues in headless/simulator environments
  }
}

export function setSoundMuted(nextMuted: boolean): void {
  muted = nextMuted;
}

export function setSoundVolume(nextVolumePercent: number): void {
  const clamped = Math.max(0, Math.min(100, Math.round(nextVolumePercent)));
  volume = clamped / 100;
  for (const player of Object.values(players)) {
    if (player) {
      player.volume = volume;
    }
  }
}

export function playClick(): void {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  playSound('click');
}

export function playCorrect(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  playSound('correct');
}

export function playStreak(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  playSound('streak');
}

export function playWrong(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  playSound('wrong');
}

export function playLifeLost(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  playSound('life_lost');
}

export function playPass(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  playSound('pass');
}

export function playFail(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  playSound('fail');
}

export function playComplete(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  playSound('complete');
}
