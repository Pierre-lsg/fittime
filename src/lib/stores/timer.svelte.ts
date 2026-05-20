import { get } from 'svelte/store';
import { settings } from './settings';
import { feedback } from '../utils/feedback';
import { voiceCoach } from '../utils/voice-coach';

export type TimerMode = 'tabata' | 'hiit' | 'emom' | 'amrap' | 'stopwatch';
export type TimerStatus = 'idle' | 'preparing' | 'working' | 'resting' | 'paused' | 'finished';

export interface Phase {
  name: 'prepare' | 'work' | 'rest';
  duration: number; // in seconds
  round: number;
}

export interface Lap {
  index: number;
  lapTime: number;  // duration of this specific lap in ms
  splitTime: number; // cumulative time since start in ms
}

class WorkoutTimer {
  // --- Reactive States (Runes) ---
  mode = $state<TimerMode>('tabata');
  status = $state<TimerStatus>('idle');
  
  // Phase indices (for Tabata, HIIT, EMOM, AMRAP)
  phases = $state<Phase[]>([]);
  currentPhaseIndex = $state<number>(0);
  
  // Timing values
  phaseSecondsRemaining = $state<number>(0);
  totalWorkoutSecondsRemaining = $state<number>(0);
  totalWorkoutSecondsElapsed = $state<number>(0);
  
  // Stopwatch specific states
  stopwatchElapsedMs = $state<number>(0);
  stopwatchLapElapsedMs = $state<number>(0);
  laps = $state<Lap[]>([]);
  
  // AMRAP specific states
  amrapRounds = $state<number>(0);
  
  // --- Non-reactive internal machinery ---
  private animationFrameId: number | null = null;
  private lastTimestamp = 0;
  private accumulatedTimeMs = 0;
  private phaseAccumulatedMs = 0;
  private lastBeepSecond = -1; // Prevent playing multiple beeps in the same second
  private wakeLock: any = null;

  constructor() {
    if (typeof window !== 'undefined') {
      document.addEventListener('visibilitychange', async () => {
        if (document.visibilityState === 'visible') {
          if (this.status === 'working' || this.status === 'preparing' || this.status === 'resting') {
            await this.requestWakeLock();
          }
        }
      });
    }
  }

  private async requestWakeLock() {
    try {
      if (typeof window !== 'undefined' && 'wakeLock' in navigator) {
        this.wakeLock = await navigator.wakeLock.request('screen');
        console.log('🔒 Wake Lock actif : l\'écran ne se mettra pas en veille.');
      }
    } catch (err) {
      console.warn('Impossible d\'activer le Wake Lock :', err);
    }
  }

  private releaseWakeLock() {
    if (this.wakeLock) {
      this.wakeLock.release().then(() => {
        this.wakeLock = null;
        console.log('🔓 Wake Lock libéré.');
      }).catch((err: any) => {
        console.error('Erreur lors de la libération du Wake Lock :', err);
      });
    }
  }

  // --- Derived Values ($derived) ---
  currentPhase = $derived.by(() => {
    if (this.mode === 'stopwatch') return null;
    return this.phases[this.currentPhaseIndex] || null;
  });

  totalWorkoutDuration = $derived.by(() => {
    if (this.mode === 'stopwatch') return 0;
    return this.phases.reduce((sum, phase) => sum + phase.duration, 0);
  });

  progressPercent = $derived.by(() => {
    if (this.mode === 'stopwatch') return 0;
    const duration = this.totalWorkoutDuration;
    if (duration === 0) return 0;
    return (this.totalWorkoutSecondsElapsed / duration) * 100;
  });

  phaseProgressPercent = $derived.by(() => {
    if (this.mode === 'stopwatch' || !this.currentPhase) return 0;
    const duration = this.currentPhase.duration;
    if (duration === 0) return 0;
    const elapsed = duration - this.phaseSecondsRemaining;
    return (elapsed / duration) * 100;
  });

  // --- Methods ---
  
  setMode(newMode: TimerMode) {
    this.reset();
    this.mode = newMode;
  }

  // Compile standard workout intervals based on settings
  private compilePhases() {
    const s = get(settings);
    const modeConfig = s[this.mode as keyof typeof s];
    
    if (!modeConfig || typeof modeConfig === 'boolean') {
      this.phases = [];
      return;
    }

    const config = modeConfig as typeof s.tabata;
    const compiled: Phase[] = [];

    // 1. Preparation phase (common to all countdown modes)
    if (config.prepTime > 0) {
      compiled.push({ name: 'prepare', duration: config.prepTime, round: 0 });
    }

    // 2. Mode specific structure
    if (this.mode === 'tabata' || this.mode === 'hiit') {
      for (let r = 1; r <= config.rounds; r++) {
        compiled.push({ name: 'work', duration: config.workTime, round: r });
        // Add rest except maybe after the very last round? Standard Tabata has rest after last round.
        if (config.restTime > 0) {
          compiled.push({ name: 'rest', duration: config.restTime, round: r });
        }
      }
    } else if (this.mode === 'emom') {
      // EMOM counts total duration in seconds. Typically 60 seconds intervals.
      // So round size = duration / 60
      const totalSeconds = config.duration;
      const roundsCount = Math.ceil(totalSeconds / 60);
      for (let r = 1; r <= roundsCount; r++) {
        // Each round is 1 minute (60s)
        compiled.push({ name: 'work', duration: 60, round: r });
      }
    } else if (this.mode === 'amrap') {
      // AMRAP is just one long Work phase
      compiled.push({ name: 'work', duration: config.duration, round: 1 });
    }

    this.phases = compiled;
  }

  // Initialize and start the workout
  start() {
    if (this.status !== 'paused' && this.status !== 'idle') return;

    if (this.status === 'idle') {
      feedback.playSuccess();
      if (this.mode !== 'stopwatch') {
        this.compilePhases();
        if (this.phases.length === 0) return;
        
        this.currentPhaseIndex = 0;
        this.amrapRounds = 0;
        
        const firstPhase = this.phases[0];
        this.status = firstPhase.name === 'prepare' ? 'preparing' : 'working';
        this.phaseSecondsRemaining = firstPhase.duration;
        this.totalWorkoutSecondsRemaining = this.totalWorkoutDuration;
        this.totalWorkoutSecondsElapsed = 0;
        
        this.accumulatedTimeMs = 0;
        this.phaseAccumulatedMs = 0;
        this.lastBeepSecond = -1;
        
        // Announce first phase of workout
        voiceCoach.announcePhase(firstPhase.name === 'prepare' ? 'prepare' : 'work');
      } else {
        // Stopwatch initialization
        this.status = 'working';
        this.stopwatchElapsedMs = 0;
        this.stopwatchLapElapsedMs = 0;
        this.laps = [];
        this.accumulatedTimeMs = 0;
      }
    } else {
      // Resume from paused
      feedback.playSuccess();
      this.status = this.mode === 'stopwatch' ? 'working' : this.getResumeStatus();
    }

    this.lastTimestamp = performance.now();
    this.animationFrameId = requestAnimationFrame((t) => this.tick(t));
    this.requestWakeLock();
  }

  private getResumeStatus(): TimerStatus {
    if (!this.currentPhase) return 'idle';
    if (this.currentPhase.name === 'prepare') return 'preparing';
    return this.currentPhase.name === 'work' ? 'working' : 'resting';
  }

  pause() {
    if (this.status === 'idle' || this.status === 'paused' || this.status === 'finished') return;
    
    feedback.playSuccess();
    this.status = 'paused';
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.releaseWakeLock();
  }

  reset() {
    feedback.playSuccess();
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.releaseWakeLock();

    this.status = 'idle';
    this.phases = [];
    this.currentPhaseIndex = 0;
    this.phaseSecondsRemaining = 0;
    this.totalWorkoutSecondsRemaining = 0;
    this.totalWorkoutSecondsElapsed = 0;
    this.accumulatedTimeMs = 0;
    this.phaseAccumulatedMs = 0;
    this.lastBeepSecond = -1;
    
    this.stopwatchElapsedMs = 0;
    this.stopwatchLapElapsedMs = 0;
    this.laps = [];
    this.amrapRounds = 0;
  }

  // Records a lap for classical stopwatch
  lap() {
    if (this.mode !== 'stopwatch' || this.status !== 'working') return;
    
    feedback.playSuccess();
    
    const lapIndex = this.laps.length + 1;
    const currentLapTime = this.stopwatchLapElapsedMs;
    const currentSplitTime = this.stopwatchElapsedMs;
    
    this.laps = [
      {
        index: lapIndex,
        lapTime: currentLapTime,
        splitTime: currentSplitTime
      },
      ...this.laps // prepended to show latest first
    ];
    
    this.stopwatchLapElapsedMs = 0;
  }

  // Increment AMRAP rounds
  incrementAmrapRound() {
    if (this.mode !== 'amrap' || (this.status !== 'working' && this.status !== 'preparing')) return;
    feedback.playSuccess();
    this.amrapRounds += 1;
  }

  decrementAmrapRound() {
    if (this.mode !== 'amrap' || this.amrapRounds <= 0) return;
    feedback.vibrate(30);
    this.amrapRounds -= 1;
  }

  // Unified Frame Tick handler
  private tick(timestamp: number) {
    if (this.status === 'paused' || this.status === 'idle' || this.status === 'finished') return;

    const delta = timestamp - this.lastTimestamp;
    this.lastTimestamp = timestamp;

    if (this.mode === 'stopwatch') {
      this.stopwatchElapsedMs += delta;
      this.stopwatchLapElapsedMs += delta;
    } else {
      // Countdown Timer modes
      this.accumulatedTimeMs += delta;
      this.phaseAccumulatedMs += delta;

      // Handle second transitions for countdown display and sound trigger
      const elapsedSeconds = Math.floor(this.accumulatedTimeMs / 1000);
      const phaseElapsedSeconds = Math.floor(this.phaseAccumulatedMs / 1000);

      const activePhase = this.currentPhase;
      if (activePhase) {
        // Calculate remaining seconds
        const newRemaining = Math.max(0, activePhase.duration - phaseElapsedSeconds);
        
        // Update states
        this.phaseSecondsRemaining = newRemaining;
        this.totalWorkoutSecondsElapsed = Math.min(this.totalWorkoutDuration, elapsedSeconds);
        this.totalWorkoutSecondsRemaining = Math.max(0, this.totalWorkoutDuration - elapsedSeconds);

        // Sound Trigger logic for countdown
        // Play beep ticks on 3, 2, 1 seconds left
        if (newRemaining <= 3 && newRemaining > 0 && newRemaining !== this.lastBeepSecond) {
          this.lastBeepSecond = newRemaining;
          feedback.playTick();
          const s = get(settings);
          if (s.voiceCoachEnabled) {
            voiceCoach.speak(String(newRemaining));
          }
        }

        // Phase Transition when remaining hits 0
        if (this.phaseAccumulatedMs >= activePhase.duration * 1000) {
          this.transitionToNextPhase();
        }
      }
    }

    this.animationFrameId = requestAnimationFrame((t) => this.tick(t));
  }

  // Transition between prepare -> work -> rest -> complete
  private transitionToNextPhase() {
    this.phaseAccumulatedMs = 0;
    this.currentPhaseIndex += 1;
    this.lastBeepSecond = -1;

    if (this.currentPhaseIndex < this.phases.length) {
      const next = this.phases[this.currentPhaseIndex];
      
      // Update running status
      if (next.name === 'prepare') {
        this.status = 'preparing';
        voiceCoach.announcePhase('prepare');
      } else if (next.name === 'work') {
        this.status = 'working';
        feedback.playWorkStart();
        voiceCoach.announcePhase('work');
      } else if (next.name === 'rest') {
        this.status = 'resting';
        feedback.playRestStart();
        voiceCoach.announcePhase('rest');
      }
      
      this.phaseSecondsRemaining = next.duration;
    } else {
      // Workout Complete!
      this.status = 'finished';
      this.phaseSecondsRemaining = 0;
      this.totalWorkoutSecondsRemaining = 0;
      this.totalWorkoutSecondsElapsed = this.totalWorkoutDuration;
      
      feedback.playFinished();
      voiceCoach.announcePhase('finished');
      
      // Automatic History Entry Logging
      try {
        let roundsCount = 0;
        const s = get(settings);
        if (this.mode === 'tabata') roundsCount = s.tabata.rounds;
        else if (this.mode === 'hiit') roundsCount = s.hiit.rounds;
        else if (this.mode === 'emom') roundsCount = Math.ceil(s.emom.duration / 60);
        else if (this.mode === 'amrap') roundsCount = this.amrapRounds;
        
        settings.addHistoryEntry(this.mode as any, roundsCount, this.totalWorkoutDuration);
      } catch (err) {
        console.error("Failed to save history entry:", err);
      }
      
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
      this.releaseWakeLock();
    }
  }
}

// Single singleton instance for standard app access
export const timer = new WorkoutTimer();
