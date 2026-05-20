<script lang="ts">
  import { timer } from '../stores/timer.svelte';
  import { settings } from '../stores/settings';
  import { t } from '../i18n/translations';
  import { Award, Minus, Plus } from 'lucide-svelte';

  // Helper to format MM:SS
  function formatTime(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
</script>

<div class="timer-card glass flex-center state-{timer.status} {timer.status === 'working' ? 'pulse-blue' : ''}">
  
  <!-- Linear progress bar glowing at the top -->
  {#if timer.status !== 'idle' && timer.status !== 'finished'}
    <div class="progress-bar-container">
      <div class="progress-bar-fill" style="width: {timer.progressPercent}%"></div>
    </div>
  {/if}

  <div class="timer-inner">
    <!-- State/Phase Badge -->
    <div class="status-badge-container">
      {#if timer.status === 'idle'}
        <span class="status-badge state-idle">{$t.stateReady}</span>
      {:else if timer.status === 'preparing'}
        <span class="status-badge state-prepare">{$t.statePrepare}</span>
      {:else if timer.status === 'working'}
        <span class="status-badge state-work">{$t.stateWork}</span>
      {:else if timer.status === 'paused'}
        <span class="status-badge state-paused">{$t.statePaused}</span>
      {:else if timer.status === 'finished'}
        <span class="status-badge state-finished">{$t.stateFinished}</span>
      {/if}
    </div>

    <!-- Layout Split: Time Countdown & Massive Round Stepper -->
    <div class="amrap-split">
      <div class="amrap-time-side">
        <!-- Giant remaining time -->
        <h2 class="time-text text-display">
          {formatTime(timer.phaseSecondsRemaining)}
        </h2>
        <span class="amrap-subtitle">Temps restant / Time left</span>
      </div>

      <!-- Tactile Round Incrementor -->
      <div class="amrap-rounds-counter flex-center">
        <button 
          class="round-btn minus-btn flex-center glass" 
          onclick={() => timer.decrementAmrapRound()}
          disabled={timer.status === 'idle' || timer.status === 'finished'}
          aria-label="Decrement round"
        >
          <Minus size={24} />
        </button>
        
        <div class="rounds-text-group flex-center">
          <span class="rounds-count-title">{$t.rounds}</span>
          <span class="rounds-count-value text-display">{timer.amrapRounds}</span>
        </div>

        <button 
          class="round-btn plus-btn flex-center glass" 
          onclick={() => timer.incrementAmrapRound()}
          disabled={timer.status === 'idle' || timer.status === 'finished'}
          aria-label="Increment round"
        >
          <Plus size={24} />
        </button>
      </div>
    </div>

    <!-- Metadata bottom -->
    {#if timer.status === 'idle'}
      <div class="meta-row">
        <Award class="meta-icon" size={18} />
        <span>{$t.amrapTarget.replace('{minutes}', String(Math.round($settings.amrap.duration / 60)))}</span>
      </div>
    {/if}
  </div>
</div>

<!-- Styles moved to src/lib/css/timers.css -->
