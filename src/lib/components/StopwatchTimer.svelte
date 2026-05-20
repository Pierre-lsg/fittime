<script lang="ts">
  import { timer } from '../stores/timer.svelte';
  import { t } from '../i18n/translations';
  import { Clock } from 'lucide-svelte';

  // Helper to format MM:SS.CC (centiseconds)
  function formatStopwatch(totalMs: number): string {
    const totalSeconds = Math.floor(totalMs / 1000);
    const ms = Math.floor((totalMs % 1000) / 10); // Centiseconds (00-99)
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  }
</script>

<div class="stopwatch-container flex-center" class:has-laps={timer.laps.length > 0}>
  <div class="timer-card glass flex-center state-{timer.status} {timer.status === 'working' ? 'pulse-green' : ''}">
    <div class="timer-inner">
      <!-- State/Phase Badge -->
      <div class="status-badge-container">
        {#if timer.status === 'idle'}
          <span class="status-badge state-idle">{$t.stateReady}</span>
        {:else if timer.status === 'working'}
          <span class="status-badge state-work">{$t.stateWork}</span>
        {:else if timer.status === 'paused'}
          <span class="status-badge state-paused">{$t.statePaused}</span>
        {/if}
      </div>

      <!-- Giant Stopwatch Numbers -->
      <h2 class="time-text stopwatch-text text-display">
        {formatStopwatch(timer.stopwatchElapsedMs)}
      </h2>

      <!-- Current Lap helper display -->
      {#if timer.status === 'working' || timer.status === 'paused'}
        <div class="current-lap-preview">
          <span class="preview-label">{$t.actionLap} #{timer.laps.length + 1} :</span>
          <span class="preview-value font-mono">{formatStopwatch(timer.stopwatchLapElapsedMs)}</span>
        </div>
      {:else}
        <div class="meta-row">
          <Clock size={16} />
          <span>{$t.stopwatchPrecision}</span>
        </div>
      {/if}
    </div>
  </div>

  <!-- Laps History Panel (Displays modern scrollable logs) -->
  {#if timer.laps.length > 0}
    <div class="laps-container glass">
      <div class="laps-header text-display">
        <span>{$t.stopwatchHeaderLap}</span>
        <span>{$t.stopwatchHeaderSplit}</span>
        <span>{$t.stopwatchHeaderTime}</span>
      </div>
      <div class="laps-list scrollbar-hidden">
        {#each timer.laps as lapItem, idx (lapItem.index)}
          <div class="lap-row {idx === 0 ? 'latest-lap' : ''}">
            <span class="lap-index font-dense">#{lapItem.index}</span>
            <span class="lap-split font-mono">{formatStopwatch(lapItem.splitTime)}</span>
            <span class="lap-time font-mono">{formatStopwatch(lapItem.lapTime)}</span>
          </div>
        {/each}
      </div>
    </div>
  {/if}
</div>

<!-- Styles moved to src/lib/css/timers.css -->
