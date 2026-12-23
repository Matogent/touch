const PLACES = [0.13, 0.42, 0.68];
/** Du haut du message à son milieu, et de quoi ne pas toucher la lumière du gagnant. */
const MIDDLE = 50;
const CLEAR = 185;

/**
 * Où écrire le message, en part de la hauteur de l'écran : en haut, sauf si un gagnant s'y trouve.
 * On prend alors la place la plus éloignée de tous les gagnants.
 */
export function messagePlace(winnersY: number[], height: number): number {
  const room = (place: number) => Math.min(...winnersY.map((y) => Math.abs(y - place * height - MIDDLE)));
  if (room(PLACES[0]) >= CLEAR) return PLACES[0];
  return PLACES.reduce((best, place) => (room(place) > room(best) ? place : best));
}
