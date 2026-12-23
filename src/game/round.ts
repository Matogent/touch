/** Une manche : qui a le doigt posé, où on en est, et qui a gagné. Aucune dépendance à React. */

export type Phase = 'waiting' | 'counting' | 'result';

export type Rules = {
  /** Nombre de gagnants à tirer. */
  winners: number;
  /** Nombre exact de joueurs attendus, ou null pour partir avec tous les doigts posés. */
  players: number | null;
};

export type Finger = { id: string; x: number; y: number; color: number };

export type Round = {
  phase: Phase;
  fingers: Finger[];
  winners: string[];
  /** Doigts physiquement posés, y compris ceux ignorés pendant l'affichage du résultat. */
  touching: string[];
  /** Augmente à chaque nouvelle manche. */
  number: number;
  /** Augmente à chaque (re)départ du compte à rebours. */
  countdown: number;
  drawnAt: number;
};

export type Touch = { id: string; x: number; y: number };

export type Action =
  | { type: 'down'; touches: Touch[]; active: string[]; rules: Rules; now: number }
  | { type: 'move'; touches: Touch[] }
  | { type: 'up'; ids: string[]; rules: Rules }
  | { type: 'draw'; countdown: number; winners: string[]; now: number };

export const MAX_FINGERS = 10;
/** Durée pendant laquelle un doigt reposé par erreur n'efface pas le résultat. */
export const RESULT_HOLD_MS = 1200;

export const initialRound: Round = {
  phase: 'waiting',
  fingers: [],
  winners: [],
  touching: [],
  number: 0,
  countdown: 0,
  drawnAt: 0,
};

export function canDraw(count: number, rules: Rules): boolean {
  if (rules.players !== null && count !== rules.players) return false;
  return count >= 2 && count > rules.winners;
}

/** Tire `count` éléments distincts, tous avec la même probabilité (Fisher-Yates partiel). */
export function pick<T>(items: readonly T[], count: number, random: () => number = Math.random): T[] {
  const pool = [...items];
  const total = Math.min(count, pool.length);
  for (let i = 0; i < total; i++) {
    const j = i + Math.floor(random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, total);
}

function freeColor(fingers: Finger[]): number {
  let color = 0;
  while (fingers.some((finger) => finger.color === color)) color++;
  return color;
}

/** Applique une nouvelle liste de doigts et (re)lance le compte à rebours si les règles le permettent. */
function withFingers(round: Round, fingers: Finger[], rules: Rules): Round {
  const ready = canDraw(fingers.length, rules);
  return {
    ...round,
    fingers,
    phase: ready ? 'counting' : 'waiting',
    countdown: ready ? round.countdown + 1 : round.countdown,
  };
}

export function roundReducer(round: Round, action: Action): Round {
  switch (action.type) {
    case 'down': {
      const nobodyWasTouching = round.touching.length === 0;
      const touching = action.active;
      let base: Round = { ...round, touching };

      if (round.phase === 'result') {
        const held = action.now - round.drawnAt < RESULT_HOLD_MS;
        if (!nobodyWasTouching || held) return base;
        base = { ...base, phase: 'waiting', fingers: [], winners: [], number: round.number + 1 };
      }

      // Un doigt dont le système n'a jamais signalé le départ ne doit pas rester en jeu.
      const fingers = base.fingers.filter((finger) => touching.includes(finger.id));
      for (const touch of action.touches) {
        if (fingers.length >= MAX_FINGERS) break;
        if (fingers.some((finger) => finger.id === touch.id)) continue;
        fingers.push({ ...touch, color: freeColor(fingers) });
      }
      return withFingers(base, fingers, action.rules);
    }

    case 'move': {
      if (round.phase === 'result') return round;
      return {
        ...round,
        fingers: round.fingers.map((finger) => {
          const touch = action.touches.find((t) => t.id === finger.id);
          return touch ? { ...finger, x: touch.x, y: touch.y } : finger;
        }),
      };
    }

    case 'up': {
      const base = { ...round, touching: round.touching.filter((id) => !action.ids.includes(id)) };
      if (round.phase === 'result') return base;
      const fingers = round.fingers.filter((finger) => !action.ids.includes(finger.id));
      if (fingers.length === round.fingers.length) return base;
      return withFingers(base, fingers, action.rules);
    }

    case 'draw': {
      // Un tirage lancé par un compte à rebours déjà interrompu est ignoré.
      if (round.phase !== 'counting' || action.countdown !== round.countdown) return round;
      return { ...round, phase: 'result', winners: action.winners, drawnAt: action.now };
    }
  }
}
