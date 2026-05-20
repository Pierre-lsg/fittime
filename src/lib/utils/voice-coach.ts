import { get } from 'svelte/store';
import { settings } from '../stores/settings';
import { locale } from '../i18n/translations';

class VoiceCoach {
  private lastSpokenText: string = "";
  private lastSpokenTime: number = 0;

  speak(text: string) {
    const $settings = get(settings);
    if (!$settings.voiceCoachEnabled || typeof window === 'undefined' || !window.speechSynthesis) {
      return;
    }
    
    // Prevent duplicate phrase loops within 800ms
    const now = Date.now();
    if (text === this.lastSpokenText && (now - this.lastSpokenTime) < 800) {
      return;
    }

    // Cancel ongoing speech to react instantly
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const $locale = get(locale);
    
    // Select correct lang code
    if ($locale === 'fr') utterance.lang = 'fr-FR';
    else if ($locale === 'es') utterance.lang = 'es-ES';
    else if ($locale === 'de') utterance.lang = 'de-DE';
    else if ($locale === 'it') utterance.lang = 'it-IT';
    else utterance.lang = 'en-US';

    utterance.rate = 1.2; // Quick dynamic rate
    utterance.pitch = 1.0;
    
    this.lastSpokenText = text;
    this.lastSpokenTime = now;
    
    window.speechSynthesis.speak(utterance);
  }

  announcePhase(phase: 'prepare' | 'work' | 'rest' | 'finished') {
    const $locale = get(locale);
    let phrase = "";
    
    if ($locale === 'fr') {
      if (phase === 'prepare') phrase = "Préparez-vous";
      else if (phase === 'work') phrase = "Travail !";
      else if (phase === 'rest') phrase = "Repos !";
      else if (phase === 'finished') phrase = "Félicitations, entraînement terminé !";
    } else if ($locale === 'es') {
      if (phase === 'prepare') phrase = "Prepárate";
      else if (phase === 'work') phrase = "Trabajo !";
      else if (phase === 'rest') phrase = "Descanso !";
      else if (phase === 'finished') phrase = "Entrenamiento completado";
    } else if ($locale === 'de') {
      if (phase === 'prepare') phrase = "Bereit machen";
      else if (phase === 'work') phrase = "Los geht's";
      else if (phase === 'rest') phrase = "Pause !";
      else if (phase === 'finished') phrase = "Training beendet";
    } else if ($locale === 'it') {
      if (phase === 'prepare') phrase = "Preparati";
      else if (phase === 'work') phrase = "Lavoro !";
      else if (phase === 'rest') phrase = "Riposo !";
      else if (phase === 'finished') phrase = "Allenamento completato";
    } else { // default to English
      if (phase === 'prepare') phrase = "Get ready";
      else if (phase === 'work') phrase = "Work !";
      else if (phase === 'rest') phrase = "Rest !";
      else if (phase === 'finished') phrase = "Congratulations, workout finished !";
    }
    
    this.speak(phrase);
  }
}

export const voiceCoach = new VoiceCoach();
