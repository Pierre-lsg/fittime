<script lang="ts">
  import { timer } from '../stores/timer.svelte';
  import { settings } from '../stores/settings';
  import { t } from '../i18n/translations';
  import { Clock, Activity } from 'lucide-svelte';

  // Helper to format MM:SS
  function formatTime(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  // Calculate total EMOM rounds
  const totalRounds = $derived(Math.ceil($settings.emom.duration / 60));
</script>

<div class="timer-card glass flex-center state-{timer.status} {timer.status === 'working' ? 'pulse-orange' : ''}">
  
  <!-- Linear progress bar glowing at the top (showing progress within current minute) -->
  {#if timer.status !== 'idle' && timer.status !== 'finished'}
    <div class="progress-bar-container">
      <div class="progress-bar-fill" style="width: {timer.phaseProgressPercent}%"></div>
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
        <span class="status-badge state-work">{$t.stateWork} (Min {timer.currentPhase?.round})</span>
      {:else if timer.status === 'paused'}
        <span class="status-badge state-paused">{$t.statePaused}</span>
      {:else if timer.status === 'finished'}
        <span class="status-badge state-finished">{$t.stateFinished}</span>
      {/if}
    </div>

    <!-- Giant Numbers (Seconds left in the current minute) -->
    <h2 class="time-text text-display">
      {formatTime(timer.phaseSecondsRemaining)}
    </h2>

    <!-- Metadata (Current Round / Total Workout) -->
    <div class="meta-info text-display">
      {#if timer.status !== 'idle' && timer.status !== 'finished' && timer.currentPhase}
        <div class="meta-row font-dense">
          <Activity class="meta-icon" size={18} />
          <span>{$t.emomIntervalProgress.replace('{current}', String(timer.currentPhase.round)).replace('{total}', String(totalRounds))}</span>
        </div>
        <div class="sub-meta">
          <span>{$t.totalRemaining} : {formatTime(timer.totalWorkoutSecondsRemaining)}</span>
        </div>
      {:else}
        <div class="meta-row">
          <Clock class="meta-icon" size={18} />
          <span>{$t.emomIntervalsSub.replace('{total}', String(totalRounds)).replace('{minutes}', String(Math.round($settings.emom.duration / 60)))}</span>
        </div>
      {/if}
    </div>
  </div>
</div>

<!-- Styles moved to src/lib/css/timers.css -->
