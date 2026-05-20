<script lang="ts">
  import { settings } from "../stores/settings";
  import { locale, t } from "../i18n/translations";
  import { feedback } from "../utils/feedback";
  import {
    X,
    Volume2,
    VolumeX,
    Smartphone,
    RefreshCw,
    Languages,
    Settings,
    Sun,
    Moon,
    Mic,
    Trash2,
  } from "lucide-svelte";
  import { fade, fly } from "svelte/transition";

  interface Props {
    isOpen: boolean;
    onClose: () => void;
    activeMode?: string | null;
  }
  let { isOpen, onClose, activeMode = null }: Props = $props();

  // Helper to change values safely with tactile feedback
  function adjustVal(
    mode: "tabata" | "hiit" | "emom" | "amrap",
    field: string,
    amount: number,
    min = 1,
    max = 3600,
  ) {
    feedback.vibrate(30);
    const config = $settings[mode];
    const current = config[field as keyof typeof config];
    const updatedVal = Math.min(max, Math.max(min, current + amount));
    settings.updateTimerConfig(mode, { [field]: updatedVal });
  }

  function toggleLanguage() {
    feedback.playSuccess();
    locale.update((current) => (current === "fr" ? "en" : "fr"));
  }

  function handleReset() {
    feedback.playSuccess();
    if (confirm($t.cancel + "?")) {
      settings.resetToDefaults();
    }
  }
</script>

{#if isOpen}
  <!-- Backdrop -->
  <button
    class="modal-backdrop"
    onclick={onClose}
    aria-label={$t.close}
    transition:fade={{ duration: 200 }}
  ></button>

  <!-- Sliding Drawer Panel -->
  <div
    class="settings-drawer glass"
    transition:fly={{ x: 350, duration: 300, opacity: 1 }}
  >
    <div class="panel-header">
      <div class="header-title-group">
        <Settings class="icon-accent" size={20} />
        <h2 class="text-display">{$t.settings}</h2>
      </div>
      <button
        class="icon-btn close-btn"
        onclick={onClose}
        aria-label={$t.close}
      >
        <X size={20} />
      </button>
    </div>

    <div class="panel-body">
      <!-- General App Options -->
      <div class="settings-section">
        <h3 class="section-title">FitTime Settings</h3>

        <!-- Sound Toggle -->
        <button
          class="settings-row"
          onclick={() => {
            feedback.playSuccess();
            settings.toggleSound();
          }}
        >
          <div class="row-left">
            {#if $settings.soundEnabled}
              <Volume2 class="row-icon active" size={20} />
            {:else}
              <VolumeX class="row-icon muted" size={20} />
            {/if}
            <span>{$t.soundEnabled}</span>
          </div>
          <div class="toggle-switch {$settings.soundEnabled ? 'active' : ''}">
            <div class="toggle-dot"></div>
          </div>
        </button>

        <!-- Haptic Toggle -->
        <button
          class="settings-row"
          onclick={() => {
            settings.toggleHaptic();
            feedback.vibrate(80);
          }}
        >
          <div class="row-left">
            <Smartphone
              class="row-icon {$settings.hapticEnabled ? 'active' : ''}"
              size={20}
            />
            <span>{$t.hapticEnabled}</span>
          </div>
          <div class="toggle-switch {$settings.hapticEnabled ? 'active' : ''}">
            <div class="toggle-dot"></div>
          </div>
        </button>

        <!-- Voice Coach Toggle -->
        <button
          class="settings-row"
          onclick={() => {
            settings.toggleVoiceCoach();
            feedback.playSuccess();
          }}
        >
          <div class="row-left">
            <Mic
              class="row-icon {$settings.voiceCoachEnabled ? 'active' : ''}"
              size={20}
            />
            <span>{$t.voiceCoachSetting}</span>
          </div>
          <div class="toggle-switch {$settings.voiceCoachEnabled ? 'active' : ''}">
            <div class="toggle-dot"></div>
          </div>
        </button>

        <!-- Theme Selector -->
        <div class="settings-row-select">
          <div class="row-left-label">
            {#if $settings.theme === "light"}
              <Sun class="row-icon active" size={20} />
            {:else}
              <Moon class="row-icon active" size={20} />
            {/if}
            <span>{$t.themeSetting}</span>
          </div>
          <select 
            class="input-sub theme-select" 
            value={$settings.theme} 
            onchange={(e) => {
              feedback.playSuccess();
              settings.setTheme(e.currentTarget.value as any);
            }}
          >
            <option value="dark">🌙 {$t.themeDark}</option>
            <option value="light">☀️ {$t.themeLight}</option>
            <option value="neon-cyber">⚡ {$t.themeNeonCyber}</option>
            <option value="acid-lime">☢️ {$t.themeAcidLime}</option>
            <option value="retro-synth">👾 {$t.themeRetroSynth}</option>
          </select>
        </div>

        <!-- Language Selector -->
        <div class="settings-row-select">
          <div class="row-left-label">
            <Languages class="row-icon active" size={20} />
            <span>Langue / Language</span>
          </div>
          <select 
            class="input-sub lang-select" 
            value={$locale} 
            onchange={(e) => {
              feedback.playSuccess();
              locale.set(e.currentTarget.value);
            }}
          >
            <option value="fr">🇫🇷 Français</option>
            <option value="en">🇺🇸 English</option>
            <option value="es">🇪🇸 Español</option>
            <option value="de">🇩🇪 Deutsch</option>
            <option value="it">🇮🇹 Italiano</option>
          </select>
        </div>
      </div>

      <!-- Tabata Mode Settings -->
      {#if !activeMode || activeMode === "tabata"}
        <div class="settings-section">
          <h3 class="section-title">⏱️ {$t.tabata}</h3>

          <div class="control-box">
            <span class="control-label">{$t.prepTime}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("tabata", "prepTime", -5, 0, 60)}
                >-5s</button
              >
              <span class="step-value">{$settings.tabata.prepTime}s</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("tabata", "prepTime", 5, 0, 60)}
                >+5s</button
              >
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">{$t.workTime}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("tabata", "workTime", -5, 5, 300)}
                >-5s</button
              >
              <span class="step-value">{$settings.tabata.workTime}s</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("tabata", "workTime", 5, 5, 300)}
                >+5s</button
              >
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">{$t.restTime}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("tabata", "restTime", -5, 0, 300)}
                >-5s</button
              >
              <span class="step-value">{$settings.tabata.restTime}s</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("tabata", "restTime", 5, 0, 300)}
                >+5s</button
              >
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">{$t.cycles}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("tabata", "rounds", -1, 1, 50)}
                >-1</button
              >
              <span class="step-value">{$settings.tabata.rounds}</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("tabata", "rounds", 1, 1, 50)}
                >+1</button
              >
            </div>
          </div>

          <button 
            class="save-preset-btn" 
            onclick={() => {
              const name = prompt($t.presetName, "Tabata " + $settings.tabata.workTime + "s/" + $settings.tabata.restTime + "s");
              if (name) {
                feedback.playSuccess();
                settings.addPreset(name, 'tabata', $settings.tabata);
              }
            }}
          >
            <span>⭐ {$t.addPreset}</span>
          </button>
        </div>
      {/if}

      <!-- HIIT Settings -->
      {#if !activeMode || activeMode === "hiit"}
        <div class="settings-section">
          <h3 class="section-title">🔥 {$t.hiit}</h3>

          <div class="control-box">
            <span class="control-label">{$t.prepTime}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("hiit", "prepTime", -5, 0, 60)}
                >-5s</button
              >
              <span class="step-value">{$settings.hiit.prepTime}s</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("hiit", "prepTime", 5, 0, 60)}
                >+5s</button
              >
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">{$t.workTime}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("hiit", "workTime", -5, 5, 600)}
                >-5s</button
              >
              <span class="step-value">{$settings.hiit.workTime}s</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("hiit", "workTime", 5, 5, 600)}
                >+5s</button
              >
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">{$t.restTime}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("hiit", "restTime", -5, 0, 600)}
                >-5s</button
              >
              <span class="step-value">{$settings.hiit.restTime}s</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("hiit", "restTime", 5, 0, 600)}
                >+5s</button
              >
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">{$t.cycles}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("hiit", "rounds", -1, 1, 100)}
                >-1</button
              >
              <span class="step-value">{$settings.hiit.rounds}</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("hiit", "rounds", 1, 1, 100)}
                >+1</button
              >
            </div>
          </div>

          <button 
            class="save-preset-btn" 
            onclick={() => {
              const name = prompt($t.presetName, "HIIT " + $settings.hiit.workTime + "s/" + $settings.hiit.restTime + "s");
              if (name) {
                feedback.playSuccess();
                settings.addPreset(name, 'hiit', $settings.hiit);
              }
            }}
          >
            <span>⭐ {$t.addPreset}</span>
          </button>
        </div>
      {/if}

      <!-- EMOM Settings -->
      {#if !activeMode || activeMode === "emom"}
        <div class="settings-section">
          <h3 class="section-title">🔔 {$t.emom}</h3>

          <div class="control-box">
            <span class="control-label">{$t.prepTime}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("emom", "prepTime", -5, 0, 60)}
                >-5s</button
              >
              <span class="step-value">{$settings.emom.prepTime}s</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("emom", "prepTime", 5, 0, 60)}
                >+5s</button
              >
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">{$t.emomDuration}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("emom", "duration", -60, 60, 3600)}
                >-1m</button
              >
              <span class="step-value"
                >{Math.round($settings.emom.duration / 60)}
                {$t.minutesShort}</span
              >
              <button
                class="step-btn"
                onclick={() => adjustVal("emom", "duration", 60, 60, 3600)}
                >+1m</button
              >
            </div>
          </div>

          <button 
            class="save-preset-btn" 
            onclick={() => {
              const name = prompt($t.presetName, "EMOM " + Math.round($settings.emom.duration / 60) + " min");
              if (name) {
                feedback.playSuccess();
                settings.addPreset(name, 'emom', $settings.emom);
              }
            }}
          >
            <span>⭐ {$t.addPreset}</span>
          </button>
        </div>
      {/if}

      <!-- AMRAP Settings -->
      {#if !activeMode || activeMode === "amrap"}
        <div class="settings-section">
          <h3 class="section-title">💪 {$t.amrap}</h3>

          <div class="control-box">
            <span class="control-label">{$t.prepTime}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("amrap", "prepTime", -5, 0, 60)}
                >-5s</button
              >
              <span class="step-value">{$settings.amrap.prepTime}s</span>
              <button
                class="step-btn"
                onclick={() => adjustVal("amrap", "prepTime", 5, 0, 60)}
                >+5s</button
              >
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">{$t.amrapDuration}</span>
            <div class="stepper">
              <button
                class="step-btn"
                onclick={() => adjustVal("amrap", "duration", -60, 60, 7200)}
                >-1m</button
              >
              <span class="step-value"
                >{Math.round($settings.amrap.duration / 60)}
                {$t.minutesShort}</span
              >
              <button
                class="step-btn"
                onclick={() => adjustVal("amrap", "duration", 60, 60, 7200)}
                >+1m</button
              >
            </div>
          </div>

          <button 
            class="save-preset-btn" 
            onclick={() => {
              const name = prompt($t.presetName, "AMRAP " + Math.round($settings.amrap.duration / 60) + " min");
              if (name) {
                feedback.playSuccess();
                settings.addPreset(name, 'amrap', $settings.amrap);
              }
            }}
          >
            <span>⭐ {$t.addPreset}</span>
          </button>
        </div>
      {/if}



      <!-- Reset button -->
      <button class="input-sub reset-defaults-btn" onclick={handleReset}>
        <RefreshCw size={16} />
        <span>{$t.resetPref}</span>
      </button>
    </div>
  </div>
{/if}

<!-- Styles moved to src/lib/css/settings-modal.css -->
