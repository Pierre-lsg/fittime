<svelte:options runes={true} />

<script lang="ts">
  import { timer, type TimerMode } from '../stores/timer.svelte';
  import { settings } from '../stores/settings';
  import { t } from '../i18n/translations';
  import { feedback } from '../utils/feedback';
  import { Flame, Activity, Hourglass, Award, Clock, ArrowRight, Star, Trash2 } from 'lucide-svelte';

  // Svelte 5 Props syntax
  let { onSelectMode }: { onSelectMode: (mode: TimerMode) => void } = $props();

  // Helper to format minutes
  function formatMinutes(seconds: number): string {
    return `${Math.round(seconds / 60)} ${$t.minutesShort}`;
  }

  // Pre-calculate full duration for Tabata/HIIT
  function getTabataTotalDuration(): string {
    const s = $settings.tabata;
    const totalSec = s.rounds * (s.workTime + s.restTime);
    const m = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function getHiitTotalDuration(): string {
    const s = $settings.hiit;
    const totalSec = s.rounds * (s.workTime + s.restTime);
    const m = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }
</script>

<div class="home-screen-content">
  <div class="hero-section">
    <h2 class="hero-title text-display">{$t.appSubtitle}</h2>
    <p class="hero-desc">{$t.heroDesc}</p>
  </div>

  <div class="modes-grid">
    <!-- TABATA -->
    <button 
      class="mode-card glass" 
      onclick={() => { feedback.playSuccess(); onSelectMode('tabata'); }}
    >
      <div class="card-glow tabata-glow"></div>
      <div class="card-header-row">
        <div class="icon-circle tabata-icon">
          <Flame size={24} />
        </div>
        <span class="mode-badge tabata-badge">{$t.tabata}</span>
      </div>
      <div class="card-info">
        <h3 class="text-display">{$t.tabataTitle}</h3>
        <p class="mode-summary">{$t.tabataDesc}</p>
        <div class="preset-meta">
          <span class="meta-tag">{$settings.tabata.rounds} {$t.rounds}</span>
          <span class="meta-tag">{$settings.tabata.workTime}s / {$settings.tabata.restTime}s</span>
          <span class="meta-tag duration">{$t.totalLabel} {getTabataTotalDuration()}</span>
        </div>
      </div>
      <div class="card-footer">
        <span>{$t.actionStartSession}</span>
        <ArrowRight size={16} class="arrow-icon" />
      </div>
    </button>

    <!-- HIIT -->
    <button 
      class="mode-card glass" 
      onclick={() => { feedback.playSuccess(); onSelectMode('hiit'); }}
    >
      <div class="card-glow hiit-glow"></div>
      <div class="card-header-row">
        <div class="icon-circle hiit-icon">
          <Activity size={24} />
        </div>
        <span class="mode-badge hiit-badge">{$t.hiit}</span>
      </div>
      <div class="card-info">
        <h3 class="text-display">{$t.hiitTitle}</h3>
        <p class="mode-summary">{$t.hiitDesc}</p>
        <div class="preset-meta">
          <span class="meta-tag">{$settings.hiit.rounds} {$t.rounds}</span>
          <span class="meta-tag">{$settings.hiit.workTime}s / {$settings.hiit.restTime}s</span>
          <span class="meta-tag duration">{$t.totalLabel} {getHiitTotalDuration()}</span>
        </div>
      </div>
      <div class="card-footer">
        <span>{$t.actionStartSession}</span>
        <ArrowRight size={16} class="arrow-icon" />
      </div>
    </button>

    <!-- EMOM -->
    <button 
      class="mode-card glass" 
      onclick={() => { feedback.playSuccess(); onSelectMode('emom'); }}
    >
      <div class="card-glow emom-glow"></div>
      <div class="card-header-row">
        <div class="icon-circle emom-icon">
          <Clock size={24} />
        </div>
        <span class="mode-badge emom-badge">{$t.emom}</span>
      </div>
      <div class="card-info">
        <h3 class="text-display">{$t.emomTitle}</h3>
        <p class="mode-summary">{$t.emomDesc}</p>
        <div class="preset-meta">
          <span class="meta-tag">{$t.everyMinute}</span>
          <span class="meta-tag duration">{$t.durationLabel} {formatMinutes($settings.emom.duration)}</span>
        </div>
      </div>
      <div class="card-footer">
        <span>{$t.actionStartSession}</span>
        <ArrowRight size={16} class="arrow-icon" />
      </div>
    </button>

    <!-- AMRAP -->
    <button 
      class="mode-card glass" 
      onclick={() => { feedback.playSuccess(); onSelectMode('amrap'); }}
    >
      <div class="card-glow amrap-glow"></div>
      <div class="card-header-row">
        <div class="icon-circle amrap-icon">
          <Award size={24} />
        </div>
        <span class="mode-badge amrap-badge">{$t.amrap}</span>
      </div>
      <div class="card-info">
        <h3 class="text-display">{$t.amrapTitle}</h3>
        <p class="mode-summary">{$t.amrapDesc}</p>
        <div class="preset-meta">
          <span class="meta-tag">{$t.roundCounter}</span>
          <span class="meta-tag duration">{$t.durationLabel} {formatMinutes($settings.amrap.duration)}</span>
        </div>
      </div>
      <div class="card-footer">
        <span>{$t.actionStartSession}</span>
        <ArrowRight size={16} class="arrow-icon" />
      </div>
    </button>

    <!-- STOPWATCH (Chronomètre) -->
    <button 
      class="mode-card glass stopwatch-card" 
      onclick={() => { feedback.playSuccess(); onSelectMode('stopwatch'); }}
    >
      <div class="card-glow stopwatch-glow"></div>
      <div class="card-header-row">
        <div class="icon-circle stopwatch-icon">
          <Hourglass size={24} />
        </div>
        <span class="mode-badge stopwatch-badge">{$t.stopwatch}</span>
      </div>
      <div class="card-info">
        <h3 class="text-display">{$t.stopwatchTitle}</h3>
        <p class="mode-summary">{$t.stopwatchDesc}</p>
        <div class="preset-meta">
          <span class="meta-tag">{$t.stopwatchSub1}</span>
          <span class="meta-tag">{$t.stopwatchSub2}</span>
        </div>
      </div>
      <div class="card-footer">
        <span>{$t.actionStartSession}</span>
        <ArrowRight size={16} class="arrow-icon" />
      </div>
    </button>
  </div>

  <!-- Custom Presets Section -->
  {#if $settings.presets && $settings.presets.length > 0}
    <div class="presets-section">
      <h2 class="presets-title text-display">⭐ {$t.customPresets}</h2>
      <div class="presets-grid">
        {#each $settings.presets as preset}
          <div class="preset-card glass">
            <button 
              class="preset-card-btn" 
              onclick={() => {
                feedback.playSuccess();
                settings.updateTimerConfig(preset.mode, preset.config);
                onSelectMode(preset.mode);
              }}
            >
              <div class="preset-card-header">
                <span class="preset-mode-badge mode-{preset.mode}">{preset.mode.toUpperCase()}</span>
                <h4 class="preset-name">{preset.name}</h4>
              </div>
              <div class="preset-info">
                {#if preset.mode === 'tabata' || preset.mode === 'hiit'}
                  <span>{preset.config.rounds} {$t.rounds} • {preset.config.workTime}s / {preset.config.restTime}s</span>
                {:else if preset.mode === 'emom' || preset.mode === 'amrap'}
                  <span>{$t.durationLabel} {Math.round(preset.config.duration / 60)} {$t.minutesShort}</span>
                {/if}
              </div>
            </button>
            <button 
              class="delete-preset-btn" 
              onclick={(e) => {
                e.stopPropagation();
                feedback.playSuccess();
                settings.deletePreset(preset.id);
              }}
              aria-label="Supprimer preset"
            >
              <Trash2 size={16} />
            </button>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- History & Activity Section -->
  {#if $settings.history && $settings.history.length > 0}
    {@const totalSec = $settings.history.reduce((sum, h) => sum + h.duration, 0)}
    {@const totalMin = Math.floor(totalSec / 60)}
    {@const totalHrs = Math.floor(totalMin / 60)}
    {@const remainingMin = totalMin % 60}
    
    <div id="stats-section" class="presets-section stats-dashboard-section">
      <h2 class="presets-title text-display">📊 {$t.historyTitle}</h2>
      
      <div class="stats-summary-grid">
        <div class="stats-summary-card glass">
          <span class="stats-card-label">{$t.historyTotalTime}</span>
          <span class="stats-card-value font-dense">
            {#if totalHrs > 0}
              {totalHrs}{$t.hoursShort} {remainingMin}{$t.minutesShort}
            {:else}
              {totalMin}{$t.minutesShort} {totalSec % 60}s
            {/if}
          </span>
        </div>
        <div class="stats-summary-card glass">
          <span class="stats-card-label">Séances Complétées</span>
          <span class="stats-card-value font-dense">{$settings.history.length}</span>
        </div>
      </div>
      
      <div class="history-list glass">
        {#each $settings.history.slice(0, 5) as item}
          <div class="history-item">
            <div class="history-item-left">
              <span class="history-mode-tag mode-{item.mode}">{item.mode.toUpperCase()}</span>
              <span class="history-date">{item.date}</span>
            </div>
            <div class="history-item-right">
              {#if item.mode === 'tabata' || item.mode === 'hiit'}
                <span class="history-rounds">{item.rounds} {$t.rounds}</span>
              {/if}
              <span class="history-dur">({Math.floor(item.duration / 60)}m {item.duration % 60}s)</span>
            </div>
          </div>
        {/each}
      </div>
      
      <button 
        class="clear-history-btn" 
        style="margin-top: 1.25rem; width: fit-content;"
        onclick={() => {
          if (confirm($t.historyClear + " ?")) {
            feedback.playSuccess();
            settings.clearHistory();
          }
        }}
      >
        <Trash2 size={14} />
        <span>{$t.historyClear}</span>
      </button>
    </div>
  {/if}
</div>

<!-- Styles moved to src/lib/css/home-screen.css -->
