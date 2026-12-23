import type { Touch } from './round.ts';

type Listener = (x: number, y: number) => void;

export type Positions = ReturnType<typeof createPositions>;

/**
 * Où est chaque doigt en ce moment. Tenu hors de React, car un téléphone envoie
 * plus de cent positions par seconde et par doigt.
 */
export function createPositions() {
  const latest = new Map<string, Touch>();
  const listeners = new Map<string, Listener>();

  return {
    set(touches: Touch[]) {
      for (const touch of touches) {
        latest.set(touch.id, touch);
        listeners.get(touch.id)?.(touch.x, touch.y);
      }
    },
    /** Oublie les doigts qui ne sont plus posés. */
    keep(ids: string[]) {
      for (const id of [...latest.keys()]) if (!ids.includes(id)) latest.delete(id);
    },
    all: () => [...latest.values()],
    /** Prévient à chaque mouvement du doigt. Renvoie de quoi arrêter. */
    follow(id: string, listener: Listener) {
      listeners.set(id, listener);
      const now = latest.get(id);
      if (now) listener(now.x, now.y);
      return () => {
        if (listeners.get(id) === listener) listeners.delete(id);
      };
    },
  };
}
