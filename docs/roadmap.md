# 🚀 FitTime - Feuille de route & Idées d'améliorations

Ce document répertorie les pistes d'évolution futures pour l'application **FitTime** afin d'améliorer encore davantage l'expérience utilisateur et les fonctionnalités.

---

## 💡 Idée Majeure : Empêcher la mise en veille du téléphone (Screen Wake Lock)

Pendant un entraînement, il est crucial que l'écran reste allumé afin que l'utilisateur puisse voir le temps restant sans avoir à toucher son téléphone avec des mains moites.

### Solution technique proposée :
Utiliser l'API moderne **Screen Wake Lock API** du navigateur :
```typescript
let wakeLock: WakeLockSentinel | null = null;

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      console.log('🔒 Wake Lock actif : l\'écran ne se mettra pas en veille.');
    }
  } catch (err) {
    console.error('Impossible d\'activer le Wake Lock :', err);
  }
}

function releaseWakeLock() {
  if (wakeLock) {
    wakeLock.release();
    wakeLock = null;
    console.log('🔓 Wake Lock libéré.');
  }
}
```
* **Déclencheur** : Activer au clic sur `START` et libérer lorsque l'entraînement est mis en `PAUSE`, `RESET` ou terminé (`FINISHED`).

---

## 🎙️ Piste 2 : Coach Vocal (Synthèse vocale Web Speech API)

Pour s'entraîner sans regarder l'écran, un retour vocal premium serait un vrai plus.
* **Fonctionnalité** : Annoncer les changements de phase ("Travail !", "Repos !").
* **Décompte sonore** : Annoncer les 3 dernières secondes à haute voix ("3, 2, 1, Allez !").
* **Technique** : Utilisation de `window.speechSynthesis` avec détection automatique de la langue (fr/en).

---

## 📊 Piste 3 : Historique des entraînements & Statistiques

Permettre de suivre ses progrès et sa régularité dans le temps.
* **Stockage** : Utilisation d'**IndexedDB** (via une bibliothèque légère comme `idb` ou simple stockage local) pour enregistrer chaque séance complétée.
* **Dashboard de suivi** : Un onglet "Historique" présentant un calendrier d'activité (style GitHub contribution graph) et des graphiques sur le temps total d'effort cumulé.

---

## ⚙️ Piste 4 : Création de Presets Personnalisés

Permettre aux utilisateurs avancés de sauvegarder leurs séances types.
* **Fonctionnalité** : Au lieu des configurations globales uniques, offrir la possibilité de créer des profils nommés (ex: "Tabata Cuisses-Abdos", "HIIT Fractionné Running").
* **Raccourcis** : Épingler ses presets favoris directement sur l'écran d'accueil pour un démarrage en un seul clic.

---

## 🎵 Piste 5 : Intégration audio externe & atténuation (Audio Ducking)

* **Problématique** : Les utilisateurs écoutent souvent de la musique (Spotify, Deezer) en s'entraînant. Les bips de l'application peuvent être masqués par la musique.
* **Solution** : Configurer la session audio Web Audio API pour atténuer temporairement le volume de la musique externe pendant les alertes sonores de l'application, puis restaurer le volume.
