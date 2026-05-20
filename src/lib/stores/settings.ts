import { writable } from 'svelte/store';

export type AppTheme = 'dark' | 'light' | 'neon-cyber' | 'acid-lime' | 'retro-synth';

export interface TimerConfig {
  prepTime: number; // in seconds
  workTime: number; // in seconds
  restTime: number; // in seconds
  rounds: number;
  duration: number; // in seconds (for EMOM / AMRAP)
}

export interface WorkoutPreset {
  id: string;
  name: string;
  mode: 'tabata' | 'hiit' | 'emom' | 'amrap';
  config: TimerConfig;
}

export interface WorkoutHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  mode: 'tabata' | 'hiit' | 'emom' | 'amrap';
  rounds: number;
  duration: number; // completed duration in seconds
}

export interface AppSettings {
  tabata: TimerConfig;
  hiit: TimerConfig;
  emom: TimerConfig;
  amrap: TimerConfig;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  voiceCoachEnabled: boolean;
  theme: AppTheme;
  presets: WorkoutPreset[];
  history: WorkoutHistoryEntry[];
}

const DEFAULT_SETTINGS: AppSettings = {
  tabata: {
    prepTime: 10,
    workTime: 20,
    restTime: 10,
    rounds: 8,
    duration: 0
  },
  hiit: {
    prepTime: 15,
    workTime: 40,
    restTime: 20,
    rounds: 10,
    duration: 0
  },
  emom: {
    prepTime: 10,
    workTime: 0,
    restTime: 0,
    rounds: 0,
    duration: 10 * 60 // 10 minutes
  },
  amrap: {
    prepTime: 10,
    workTime: 0,
    restTime: 0,
    rounds: 0,
    duration: 20 * 60 // 20 minutes
  },
  soundEnabled: true,
  hapticEnabled: true,
  voiceCoachEnabled: true,
  theme: 'dark',
  presets: [],
  history: []
};

const STORAGE_KEY = 'fittime_app_settings';

// Helper to load settings from localStorage
function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge with default settings to ensure any missing fields are filled
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        tabata: { ...DEFAULT_SETTINGS.tabata, ...parsed.tabata },
        hiit: { ...DEFAULT_SETTINGS.hiit, ...parsed.hiit },
        emom: { ...DEFAULT_SETTINGS.emom, ...parsed.emom },
        amrap: { ...DEFAULT_SETTINGS.amrap, ...parsed.amrap },
        presets: parsed.presets || [],
        history: parsed.history || []
      };
    }
  } catch (e) {
    console.error("Error loading settings from localStorage:", e);
  }
  return DEFAULT_SETTINGS;
}

// Create custom store
function createSettingsStore() {
  const { subscribe, set, update } = writable<AppSettings>(loadSettings());

  return {
    subscribe,
    updateTimerConfig: (mode: 'tabata' | 'hiit' | 'emom' | 'amrap', config: Partial<TimerConfig>) => {
      update(settings => {
        const updated = {
          ...settings,
          [mode]: {
            ...settings[mode],
            ...config
          }
        };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    toggleSound: () => {
      update(settings => {
        const updated = { ...settings, soundEnabled: !settings.soundEnabled };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    toggleHaptic: () => {
      update(settings => {
        const updated = { ...settings, hapticEnabled: !settings.hapticEnabled };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    toggleVoiceCoach: () => {
      update(settings => {
        const updated = { ...settings, voiceCoachEnabled: !settings.voiceCoachEnabled };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    setTheme: (newTheme: AppTheme) => {
      update(settings => {
        const updated = { ...settings, theme: newTheme };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          document.documentElement.setAttribute('data-theme', newTheme);
        }
        return updated;
      });
    },
    toggleTheme: () => {
      update(settings => {
        const themes: AppTheme[] = ['dark', 'light', 'neon-cyber', 'acid-lime', 'retro-synth'];
        const currentIndex = themes.indexOf(settings.theme);
        const nextIndex = (currentIndex + 1) % themes.length;
        const nextTheme = themes[nextIndex];
        const updated = { ...settings, theme: nextTheme };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          document.documentElement.setAttribute('data-theme', nextTheme);
        }
        return updated;
      });
    },
    // Custom Presets Management
    addPreset: (name: string, mode: 'tabata' | 'hiit' | 'emom' | 'amrap', config: TimerConfig) => {
      update(settings => {
        const newPreset: WorkoutPreset = {
          id: 'preset_' + Date.now(),
          name,
          mode,
          config: { ...config }
        };
        const updated = {
          ...settings,
          presets: [newPreset, ...settings.presets]
        };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    deletePreset: (id: string) => {
      update(settings => {
        const updated = {
          ...settings,
          presets: settings.presets.filter(p => p.id !== id)
        };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    // Workout History Management
    addHistoryEntry: (mode: 'tabata' | 'hiit' | 'emom' | 'amrap', rounds: number, duration: number) => {
      update(settings => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;
        
        const newEntry: WorkoutHistoryEntry = {
          id: 'history_' + Date.now(),
          date: dateStr,
          timestamp: Date.now(),
          mode,
          rounds,
          duration
        };
        const updated = {
          ...settings,
          history: [newEntry, ...settings.history]
        };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    clearHistory: () => {
      update(settings => {
        const updated = {
          ...settings,
          history: []
        };
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    resetToDefaults: () => {
      set(DEFAULT_SETTINGS);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
        document.documentElement.setAttribute('data-theme', 'dark');
      }
    }
  };
}

export const settings = createSettingsStore();
