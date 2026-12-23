import { useEffect, useReducer, useRef, useState } from 'react';

import { haptics } from '../haptics';
import { tapRules, type Settings } from '../settings/settings';
import { createPositions } from './positions';
import { initialRound, pick, roundReducer, type Touch } from './round';

export type TouchHandlers = {
  /** `active` : tous les doigts posés, y compris ceux qui viennent d'arriver. */
  down: (touches: Touch[], active: Touch[]) => void;
  move: (touches: Touch[]) => void;
  up: (touches: Touch[]) => void;
};

/** Là où un joueur posé d'un toucher reste entièrement visible, entre le message et les boutons. */
export type Field = { left: number; top: number; right: number; bottom: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Relie l'écran tactile, le compte à rebours et les vibrations à la manche en cours. */
export function useRound(settings: Settings, field: Field) {
  const [round, dispatch] = useReducer(roundReducer, initialRound);
  const [positions] = useState(createPositions);
  const { winners, seconds } = settings;

  const latest = useRef({ round, settings, field });
  useEffect(() => {
    latest.current = { round, settings, field };
  });

  useEffect(() => {
    if (round.phase !== 'counting') return;
    const countdown = round.countdown;
    const buzz = (effect: () => void) => {
      if (latest.current.settings.vibrations) effect();
    };
    const ticks = setInterval(() => buzz(haptics.tick), 1000);
    const end = setTimeout(() => {
      clearInterval(ticks);
      const ids = latest.current.round.fingers.map((finger) => finger.id);
      dispatch({ type: 'draw', countdown, winners: pick(ids, winners), positions: positions.all(), now: Date.now() });
      buzz(haptics.win);
    }, seconds * 1000);
    return () => {
      clearInterval(ticks);
      clearTimeout(end);
    };
  }, [round.phase, round.countdown, seconds, winners, positions]);

  // Les joueurs posés d'un toucher ont leur propre identifiant : iOS réutilise ceux des doigts.
  const placed = useRef(0);

  // Stables d'un rendu à l'autre, pour ne pas rebrancher l'écran tactile à chaque doigt.
  const [touchHandlers] = useState<TouchHandlers>(() => ({
    down: (touches, activeTouches) => {
      if (latest.current.settings.tap) {
        if (latest.current.round.phase !== 'waiting') return;
        const { left, top, right, bottom } = latest.current.field;
        const players = touches.map(({ x, y }) => ({
          id: `joueur-${++placed.current}`,
          x: clamp(x, left, right),
          y: clamp(y, top, bottom),
        }));
        positions.set(players);
        dispatch({ type: 'place', touches: players });
        if (latest.current.settings.vibrations) haptics.touch();
        return;
      }
      const active = activeTouches.map((touch) => touch.id);
      positions.keep(active);
      positions.set(touches);
      const { settings: rules, round: current } = latest.current;
      dispatch({ type: 'down', touches, active, rules, now: Date.now() });
      if (rules.vibrations && current.phase !== 'result') haptics.touch();
    },
    // Ne passe pas par React : seul le disque concerné bouge, sans recalculer l'écran.
    move: (touches) => {
      if (!latest.current.settings.tap && latest.current.round.phase !== 'result') positions.set(touches);
    },
    up: (touches) => {
      if (latest.current.settings.tap) return;
      dispatch({ type: 'up', ids: touches.map((touch) => touch.id), rules: latest.current.settings });
    },
  }));

  const [controls] = useState(() => ({
    undo: () => dispatch({ type: 'undo' }),
    go: () => dispatch({ type: 'go', rules: tapRules(latest.current.settings) }),
    again: () => dispatch({ type: 'again' }),
    clear: () => {
      positions.keep([]);
      dispatch({ type: 'clear' });
    },
  }));

  return { round, positions, touchHandlers, controls };
}
