/**
 * 聖殿古卷塔羅室 · Web Audio API 鐘磬微音效模組
 * 完全離線合成柔和的銅磬餘韻，不依賴任何外部音訊檔案。
 * Pure JavaScript ES Module
 */

let audioCtx = null;

function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window['webkitAudioContext'];
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * 播放單聲柔和共鳴
 * @param {number} frequency
 * @param {number} duration
 * @param {number} volume
 */
export function playSanctumTone(frequency, duration = 0.45, volume = 0.045) {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playShuffleChime(enabled) {
  if (!enabled) return;
  playSanctumTone(392, 0.35, 0.035);
  setTimeout(() => playSanctumTone(493.88, 0.4, 0.03), 120);
}

export function playDrawChime(enabled) {
  if (!enabled) return;
  playSanctumTone(523.25, 0.32, 0.04);
}

export function playRevealChime(enabled) {
  if (!enabled) return;
  playSanctumTone(587.33, 0.55, 0.045);
  setTimeout(() => playSanctumTone(880, 0.65, 0.025), 90);
}
