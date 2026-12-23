import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { GestureResponderEvent, NativeTouchEvent } from 'react-native';

import type { Settings } from '../settings/settings';
import { createPositions } from './positions';
import { initialRound, pick, roundReducer, type Touch } from './round';

const toTouch = (touch: NativeTouchEvent): Touch => ({
  id: String(touch.identifier),
  x: touch.pageX,
  y: touch.pageY,
});

// react-native-web fournit des TouchList, pas de vrais tableaux.
const list = (touches: ArrayLike<NativeTouchEvent>) => Array.from(touches, toTouch);

/** Relie l'écran tactile, le compte à rebours et les vibrations à la manche en cours. */
export function useRound(settings: Settings) {
  const [round, dispatch] = useReducer(roundReducer, initialRound);
  const [positions] = useState(createPositions);
  const { winners, players, seconds, vibrations } = settings;
  const rules = useMemo(() => ({ winners, players }), [winners, players]);

  const buzz = (effect: () => Promise<void>) => {
    if (vibrations) effect().catch(() => {});
  };
  const latest = useRef({ round, buzz });
  useEffect(() => {
    latest.current = { round, buzz };
  });

  useEffect(() => {
    if (round.phase !== 'counting') return;
    const countdown = round.countdown;
    const ticks = setInterval(() => latest.current.buzz(Haptics.selectionAsync), 1000);
    const end = setTimeout(() => {
      clearInterval(ticks);
      const ids = latest.current.round.fingers.map((finger) => finger.id);
      dispatch({ type: 'draw', countdown, winners: pick(ids, winners), positions: positions.all(), now: Date.now() });
      latest.current.buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    }, seconds * 1000);
    return () => {
      clearInterval(ticks);
      clearTimeout(end);
    };
  }, [round.phase, round.countdown, seconds, winners, positions]);

  const lift = ({ nativeEvent }: GestureResponderEvent) =>
    dispatch({ type: 'up', ids: list(nativeEvent.changedTouches).map((touch) => touch.id), rules });

  const touchHandlers = {
    onTouchStart: ({ nativeEvent }: GestureResponderEvent) => {
      const touches = list(nativeEvent.changedTouches);
      const active = list(nativeEvent.touches).map((touch) => touch.id);
      positions.keep(active);
      positions.set(touches);
      dispatch({
        type: 'down',
        touches,
        active,
        rules,
        now: Date.now(),
      });
      if (round.phase !== 'result') buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    },
    // Ne passe pas par React : seul le disque concerné bouge, sans recalculer l'écran.
    onTouchMove: ({ nativeEvent }: GestureResponderEvent) => {
      if (round.phase !== 'result') positions.set(list(nativeEvent.changedTouches));
    },
    onTouchEnd: lift,
    onTouchCancel: lift,
  };

  return { round, positions, touchHandlers };
}
