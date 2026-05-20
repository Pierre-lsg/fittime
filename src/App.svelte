<script lang="ts">
  import { timer, type TimerMode } from "./lib/stores/timer.svelte";
  import { settings } from "./lib/stores/settings";
  import { t, locale } from "./lib/i18n/translations";
  import { feedback } from "./lib/utils/feedback";
  import SettingsModal from "./lib/components/SettingsModal.svelte";
  import StatsModal from "./lib/components/StatsModal.svelte";

  // Custom Modular Components
  import HomeScreen from "./lib/components/HomeScreen.svelte";
  import TabataTimer from "./lib/components/TabataTimer.svelte";
  import HiitTimer from "./lib/components/HiitTimer.svelte";
  import EmomTimer from "./lib/components/EmomTimer.svelte";
  import AmrapTimer from "./lib/components/AmrapTimer.svelte";
  import StopwatchTimer from "./lib/components/StopwatchTimer.svelte";

  import { onMount } from "svelte";
  import { fade, fly } from "svelte/transition";

  let showUpdateBanner = $state(false);

  function dismissUpdateBanner() {
    feedback.playSuccess();
    localStorage.setItem("fittime_version", "1.2.0");
    showUpdateBanner = false;
  }
  import {
    Play,
    Pause,
    RotateCcw,
    Settings as SettingsIcon,
    Plus,
    Minus,
    Volume2,
    VolumeX,
    Award,
    Clock,
    Activity,
    RotateCw,
    Flame,
    ArrowLeft,
    Sun,
    Moon,
    Zap,
    Sparkles,
    BarChart2,
  } from "lucide-svelte";

  // Navigation Router State
  let currentScreen = $state<"home" | "timer">("home");

  onMount(() => {
    document.documentElement.setAttribute(
      "data-theme",
      $settings.theme || "dark",
    );

    // Check for app upgrades
    const currentVersion = "1.2.0";
    const storedVersion = localStorage.getItem("fittime_version");
    if (storedVersion !== currentVersion) {
      setTimeout(() => {
        showUpdateBanner = true;
      }, 800);
    }
  });

  // State to control settings modal opening
  let isSettingsOpen = $state(false);
  let isStatsOpen = $state(false);

  // Time formatter helpers
  function formatTime(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }

  function formatStopwatch(totalMs: number): string {
    const totalSeconds = Math.floor(totalMs / 1000);
    const ms = Math.floor((totalMs % 1000) / 10); // Centiseconds (00-99)
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${ms.toString().padStart(2, "0")}`;
  }

  // Determine custom class depending on workout phase state
  function getThemeColorClass() {
    if (timer.status === "preparing") return "theme-prep";
    if (timer.status === "working") return "theme-work";
    if (timer.status === "resting") return "theme-rest";
    if (timer.status === "finished") return "theme-finished";
    if (timer.status === "paused") return "theme-paused";
    return "theme-idle";
  }

  function handleStartPause() {
    if (
      timer.status === "working" ||
      timer.status === "resting" ||
      timer.status === "preparing"
    ) {
      timer.pause();
    } else {
      timer.start();
    }
  }

  function handleReset() {
    if (timer.status !== "idle") {
      if (confirm($t.actionReset + " ?")) {
        timer.reset();
      }
    }
  }

  // Handle keyboard shortcuts (space for pause/resume, R for reset, L for lap, + for AMRAP round)
  function handleKeyDown(event: KeyboardEvent) {
    if (isSettingsOpen) return;

    if (event.code === "Space") {
      event.preventDefault();
      handleStartPause();
    } else if (event.code === "KeyR") {
      handleReset();
    } else if (event.code === "KeyL") {
      if (timer.mode === "stopwatch") {
        timer.lap();
      }
    } else if (event.code === "Equal" || event.code === "NumpadAdd") {
      if (timer.mode === "amrap") {
        timer.incrementAmrapRound();
      }
    }
  }

  function handleBack() {
    if (timer.status !== "idle" && timer.status !== "finished") {
      if (confirm($t.actionReset + " ?")) {
        timer.reset();
        currentScreen = "home";
      }
    } else {
      timer.reset();
      currentScreen = "home";
    }
  }
</script>

<svelte:window onkeydown={handleKeyDown} />

<!-- Full App Container with glowing themed aura background -->
<main class="app-container {getThemeColorClass()}">
  <!-- Glowing back-blob matching active workout state -->
  <div class="glow-bg"></div>

  <!-- Standard Header: hidden during active landscape workout to save space -->
  <header class="app-header glass">
    <div class="logo-area">
      {#if currentScreen === "timer"}
        <button
          class="back-btn"
          onclick={handleBack}
          aria-label={$t.back}
        >
          <ArrowLeft size={18} />
          <span class="back-text font-dense">{$t.back}</span>
        </button>
      {:else}
        <div class="logo-glow">⏱️</div>
        <div class="logo-texts">
          <h1 class="text-display">{$t.appName}</h1>
          <p class="tagline">{$t.appSubtitle}</p>
        </div>
      {/if}
    </div>

    <div class="header-actions">
      <!-- Fast Sound Toggle -->
      <button
        class="icon-btn"
        onclick={() => {
          feedback.playSuccess();
          settings.toggleSound();
        }}
        aria-label={$t.soundEnabled}
      >
        {#if $settings.soundEnabled}
          <Volume2 size={18} class="text-accent" />
        {:else}
          <VolumeX size={18} class="text-muted" />
        {/if}
      </button>

      <!-- Theme Toggle (cycles through all 5 themes with visual active feedback) -->
      <button
        class="icon-btn theme-toggle-btn theme-{$settings.theme}"
        onclick={() => {
          feedback.playSuccess();
          settings.toggleTheme();
        }}
        aria-label={$t.themeSetting}
      >
        {#if $settings.theme === "light"}
          <Sun size={18} class="theme-icon-light" />
        {:else if $settings.theme === "dark"}
          <Moon size={18} class="theme-icon-dark" />
        {:else if $settings.theme === "neon-cyber"}
          <Zap size={18} class="theme-icon-cyber" fill="currentColor" />
        {:else if $settings.theme === "acid-lime"}
          <Sparkles size={18} class="theme-icon-acid" fill="currentColor" />
        {:else if $settings.theme === "retro-synth"}
          <Activity size={18} class="theme-icon-synth" />
        {/if}
      </button>

      <!-- Direct Stats Shortcut -->
      <button
        class="icon-btn stats-trigger-btn"
        onclick={() => {
          feedback.playSuccess();
          isStatsOpen = true;
        }}
        aria-label={$t.historyTitle}
      >
        <BarChart2 size={18} />
      </button>

      <!-- Settings trigger -->
      <button
        class="icon-btn settings-trigger-btn"
        onclick={() => {
          feedback.playSuccess();
          isSettingsOpen = true;
        }}
        aria-label={$t.settings}
      >
        <SettingsIcon size={18} />
      </button>
    </div>
  </header>

  {#if currentScreen === "home"}
    <HomeScreen
      onSelectMode={(mode) => {
        timer.setMode(mode);
        currentScreen = "timer";
      }}
    />
  {:else}
    <!-- ==================== MAIN DISPLAY (GIANT TIMER AREA) ==================== -->
    <section class="timer-display-container flex-center">
      <!-- Mini notification/instruction in landscape mode -->
      <div class="landscape-hint-badge">
        <span>{$t.landscapeTip}</span>
      </div>

      {#if timer.mode === "tabata"}
        <TabataTimer />
      {:else if timer.mode === "hiit"}
        <HiitTimer />
      {:else if timer.mode === "emom"}
        <EmomTimer />
      {:else if timer.mode === "amrap"}
        <AmrapTimer />
      {:else if timer.mode === "stopwatch"}
        <StopwatchTimer />
      {/if}
    </section>

    <!-- ==================== ACTIONS PANEL (ERGONOMIC BUTTONS) ==================== -->
    <section class="controls-container flex-center">
      <!-- Secondary actions (Reset / Lap) -->
      {#if timer.mode === "stopwatch" && timer.status === "working"}
        <!-- Lap button is primary in stopwatch -->
        <button
          class="control-circle lap-btn glass pulse-blue"
          onclick={() => timer.lap()}
          aria-label={$t.actionLap}
        >
          <span class="lap-text-btn font-dense">{$t.actionLap}</span>
        </button>
      {:else}
        <!-- Reset Button -->
        <button
          class="control-circle reset-btn glass"
          onclick={handleReset}
          disabled={timer.status === "idle"}
          aria-label={$t.actionReset}
        >
          <RotateCcw size={22} class="btn-icon" />
          <span class="btn-label">{$t.actionReset}</span>
        </button>
      {/if}

      <!-- Main action button (Play/Pause) -->
      <button
        class="control-circle play-pause-btn {timer.status === 'working' ||
        timer.status === 'resting' ||
        timer.status === 'preparing'
          ? 'running'
          : ''}"
        onclick={handleStartPause}
        aria-label={timer.status === "working" ||
        timer.status === "resting" ||
        timer.status === "preparing"
          ? $t.actionPause
          : $t.actionStart}
      >
        {#if timer.status === "working" || timer.status === "resting" || timer.status === "preparing"}
          <Pause size={30} fill="white" class="btn-icon" />
        {:else}
          <Play size={30} fill="white" class="btn-icon play-adjusted" />
        {/if}
      </button>
    </section>
  {/if}

  <!-- Footer signature visible in portrait -->
  <footer class="app-footer">
    <span>FitTime © 2026 - Pierre @ obip.fr</span>
  </footer>

  <SettingsModal
    isOpen={isSettingsOpen}
    onClose={() => {
      isSettingsOpen = false;
    }}
    activeMode={currentScreen === "timer" ? timer.mode : null}
  />

  <!-- Stats Slide-out drawer -->
  <StatsModal
    isOpen={isStatsOpen}
    onClose={() => {
      isStatsOpen = false;
    }}
  />

  <!-- New Version Update Notification Modal -->
  {#if showUpdateBanner}
    <div class="modal-backdrop update-backdrop" transition:fade={{ duration: 200 }}>
      <div class="update-modal glass" transition:fly={{ y: 30, duration: 300 }}>
        <h3 class="update-title font-dense">{$t.updateTitle}</h3>
        <p class="update-subtitle">{$t.updateSubtitle}</p>
        
        <div class="update-features">
          <div class="update-feature">{$t.updateF1}</div>
          <div class="update-feature">{$t.updateF2}</div>
          <div class="update-feature">{$t.updateF3}</div>
          <div class="update-feature">{$t.updateF4}</div>
        </div>
        
        <button class="update-btn font-dense" onclick={dismissUpdateBanner}>
          <span>{$t.updateDismiss}</span>
        </button>
      </div>
    </div>
  {/if}
</main>

<!-- Styles moved to src/lib/css/app-layout.css -->
