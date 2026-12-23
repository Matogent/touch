import * as Haptics from 'expo-haptics';

const vibrate = (pattern: number | number[]) => {
  if ('vibrate' in navigator) navigator.vibrate(pattern);
};

/**
 * Safari ne sait pas vibrer : expo-haptics y clique sur un interrupteur caché, ce qui bloque la page
 * un instant. On ne le fait donc jamais pendant que les doigts se posent, seulement pour le résultat.
 */
export const haptics = {
  touch: () => vibrate(15),
  tick: () => vibrate(10),
  win: () => {
    if ('vibrate' in navigator) return vibrate([40, 100, 40]);
    // Après l'animation du gagnant, pour ne pas la saccader.
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }, 700);
  },
};
