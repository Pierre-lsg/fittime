<script lang="ts">
  import { timer } from '../stores/timer.svelte';
  import { settings } from '../stores/settings';
  import { t } from '../i18n/translations';
  import { Flame, Clock } from 'lucide-svelte';

  // Helper to format MM:SS
  function formatTime(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
</script>

<div class="timer-card glass flex-center state-{timer.status} {timer.status === 'working' ? 'pulse-green' : timer.status === 'resting' ? 'pulse-blue' : ''}">
  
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
      {:else if timer.status === 'resting'}
        <span class="status-badge state-rest">{$t.stateRest}</span>
      {:else if timer.status === 'paused'}
        <span class="status-badge state-paused">{$t.statePaused}</span>
      {:else if timer.status === 'finished'}
        <span class="status-badge state-finished">{$t.stateFinished}</span>
      {/if}
    </div>

    <!-- Giant Numbers -->
    <h2 class="time-text text-display">
      {formatTime(timer.phaseSecondsRemaining)}
    </h2>

    <!-- Metadata (Round Progress) -->
    <div class="meta-info text-display">
      {#if timer.status !== 'idle' && timer.status !== 'finished' && timer.currentPhase}
        <div class="meta-row">
          <Flame class="meta-icon text-accent" size={18} />
          <span>{$t.roundProgress.replace('{current}', String(timer.currentPhase.round)).replace('{total}', String($settings.tabata.rounds))}</span>
        </div>
      {:else}
        <div class="meta-row">
          <Clock class="meta-icon" size={18} />
          <span>{$settings.tabata.rounds} {$t.rounds} | {formatTime($settings.tabata.rounds * ($settings.tabata.workTime + $settings.tabata.restTime))}</span>
        </div>
      {/if}
    </div>
  </div>
</div>

<!-- Styles moved to src/lib/css/timers.css -->
