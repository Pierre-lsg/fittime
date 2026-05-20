<svelte:options runes={true} />

<script lang="ts">
  import { settings } from '../stores/settings';
  import { t } from '../i18n/translations';
  import { feedback } from '../utils/feedback';
  import { fade, fly } from 'svelte/transition';
  import { BarChart2, X, Trash2, Award, Clock } from 'lucide-svelte';

  // Svelte 5 Props syntax
  let { isOpen, onClose }: { isOpen: boolean; onClose: () => void } = $props();

  function handleClear() {
    if (confirm($t.historyClear + " ?")) {
      feedback.playSuccess();
      settings.clearHistory();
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

  <!-- Sliding Stats Drawer Panel -->
  <div
    class="settings-drawer glass stats-drawer"
    transition:fly={{ x: 350, duration: 300, opacity: 1 }}
  >
    <div class="panel-header">
      <div class="header-title-group">
        <BarChart2 class="icon-accent" size={20} />
        <h2 class="text-display">{$t.historyTitle}</h2>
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
      {#if $settings.history && $settings.history.length > 0}
        {@const totalSec = $settings.history.reduce((sum, h) => sum + h.duration, 0)}
        {@const totalMin = Math.floor(totalSec / 60)}
        {@const totalHrs = Math.floor(totalMin / 60)}
        {@const remainingMin = totalMin % 60}

        <!-- Big dashboard cards -->
        <div class="stats-summary-grid" style="margin-bottom: 0.5rem;">
          <div class="stats-summary-card glass" style="padding: 1rem 0.75rem;">
            <span class="stats-card-label">{$t.historyTotalTime}</span>
            <span class="stats-card-value font-dense" style="font-size: 1.35rem;">
              {#if totalHrs > 0}
                {totalHrs}{$t.hoursShort} {remainingMin}{$t.minutesShort}
              {:else}
                {totalMin}{$t.minutesShort} {totalSec % 60}s
              {/if}
            </span>
          </div>
          <div class="stats-summary-card glass" style="padding: 1rem 0.75rem;">
            <span class="stats-card-label">Séances</span>
            <span class="stats-card-value font-dense" style="font-size: 1.35rem;">{$settings.history.length}</span>
          </div>
        </div>

        <!-- History List (Scrollable logs) -->
        <div class="settings-section history-drawer-list-section" style="padding: 0.5rem; gap: 0;">
          <div class="history-list" style="max-height: calc(100vh - 350px); overflow-y: auto;">
            {#each $settings.history as item}
              <div class="history-item" style="border-bottom: 1px solid rgba(255, 255, 255, 0.03); padding: 0.85rem 0.5rem;">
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
        </div>

        <button 
          class="clear-history-btn" 
          onclick={handleClear}
          style="margin-top: 0.5rem;"
        >
          <Trash2 size={14} />
          <span>{$t.historyClear}</span>
        </button>
      {:else}
        <div class="no-history-box" style="padding: 3rem 1.5rem; text-align: center; display: flex; flex-direction: column; gap: 1rem; align-items: center; justify-content: center; background: rgba(255,255,255,0.01); border: 1px dashed rgba(255,255,255,0.05); border-radius: var(--radius-panel);">
          <Award size={48} class="text-muted" style="opacity: 0.4;" />
          <span style="color: var(--text-secondary); font-size: 0.95rem;">{$t.noHistory}</span>
        </div>
      {/if}
    </div>
  </div>
{/if}
