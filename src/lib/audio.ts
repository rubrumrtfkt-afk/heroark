let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  gainValue = 0.16,
  delayMs = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delayMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

export function triggerHaptic(pattern: number | number[], enabled: boolean): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported browsers
    }
  }
}

export function playCountdownBeep(soundEnabled: boolean, vibrationEnabled: boolean): void {
  if (soundEnabled) playTone(523.25, 110, 'triangle', 0.14);
  triggerHaptic(35, vibrationEnabled);
}

export function playGoTone(soundEnabled: boolean, vibrationEnabled: boolean): void {
  if (soundEnabled) playTone(880, 260, 'triangle', 0.22);
  triggerHaptic([60, 40, 90], vibrationEnabled);
}

export function playHoldMilestoneTick(soundEnabled: boolean): void {
  if (soundEnabled) playTone(659.25, 80, 'sine', 0.09);
}

export function playRestCompleteChime(soundEnabled: boolean, vibrationEnabled: boolean): void {
  if (soundEnabled) {
    playTone(587.33, 140, 'triangle', 0.18, 0);
    playTone(783.99, 140, 'triangle', 0.18, 150);
    playTone(1046.5, 300, 'triangle', 0.22, 310);
  }
  triggerHaptic([120, 80, 120, 80, 200], vibrationEnabled);
}
