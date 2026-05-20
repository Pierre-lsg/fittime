// Feedback utilities for FitTime (Sound and Haptics)
import { get } from 'svelte/store';
import { settings } from '../stores/settings';

class FeedbackService {
  private audioCtx: AudioContext | null = null;

  private initAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  // Play synthetic beep sound using AudioContext
  private playBeep(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
    const isSoundEnabled = get(settings).soundEnabled;
    if (!isSoundEnabled) return;

    try {
      this.initAudio();
      if (!this.audioCtx) return;

      const osc = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.value = frequency;

      gainNode.gain.setValueAtTime(volume, this.audioCtx.currentTime);
      // Clean exponential decay to avoid click sound at the end
      gainNode.gain.exponentialRampToValueAtTime(0.00001, this.audioCtx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Sound playback blocked or failed:", e);
    }
  }

  // Haptic Feedback (Vibration)
  public vibrate(ms = 50) {
    const isHapticEnabled = get(settings).hapticEnabled;
    if (!isHapticEnabled) return;

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch (e) {
        console.warn("Haptic feedback failed:", e);
      }
    }
  }

  // Countdown Beep (low pitch, e.g., for 3, 2, 1)
  public playTick() {
    this.playBeep(440, 0.15, 'triangle', 0.12);
    this.vibrate(40);
  }

  // Work start Beep (high pitch, longer duration)
  public playWorkStart() {
    this.playBeep(880, 0.35, 'sine', 0.18);
    this.vibrate(120);
  }

  // Rest start Beep (medium pitch, double pulse)
  public playRestStart() {
    this.playBeep(587.33, 0.2, 'sine', 0.15); // D5
    setTimeout(() => {
      this.playBeep(587.33, 0.2, 'sine', 0.15);
    }, 250);
    this.vibrate([80, 80, 80]);
  }

  // Workout completed fan-fare
  public playFinished() {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playBeep(freq, 0.25, 'sine', 0.15);
      }, idx * 150);
    });
    this.vibrate([100, 100, 100, 300]);
  }

  // Action Success (Click/Tap)
  public playSuccess() {
    this.playBeep(659.25, 0.08, 'sine', 0.08); // E5
    this.vibrate(50); // Standard vibration for actions
  }
}

export const feedback = new FeedbackService();
