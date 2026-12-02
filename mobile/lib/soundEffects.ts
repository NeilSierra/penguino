import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

let muted = false;
let audioModeConfigured = false;

const players: Partial<Record<'click' | 'correct' | 'wrong' | 'complete', AudioPlayer>> = {};

function ensureAudioMode(): void {
  if (audioModeConfigured) return;
  audioModeConfigured = true;
  void setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
  }).catch(() => {});
}

function getPlayer(name: 'click' | 'correct' | 'wrong' | 'complete'): AudioPlayer | null {
  try {
    ensureAudioMode();
    if (!players[name]) {
      const source =
        name === 'click'
          ? require('../assets/sounds/click.wav')
          : name === 'correct'
          ? require('../assets/sounds/correct.wav')
          : name === 'wrong'
          ? require('../assets/sounds/wrong.wav')
          : require('../assets/sounds/complete.wav');
      const player = createAudioPlayer(source);
      player.volume = 1.0;
      players[name] = player;
    }
    return players[name] ?? null;
  } catch {
    return null;
  }
}

function playSound(name: 'click' | 'correct' | 'wrong' | 'complete'): void {
  if (muted) return;
  try {
    const player = getPlayer(name);
    if (player) {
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

export function playClick(): void {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  playSound('click');
}

export function playCorrect(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  playSound('correct');
}

export function playWrong(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  playSound('wrong');
}

export function playComplete(): void {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  playSound('complete');
}
