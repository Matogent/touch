import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useReducer, useRef } from 'react';
import type { GestureResponderEvent, NativeTouchEvent } from 'react-native';

import type { Settings } from '../settings/settings';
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
      dispatch({ type: 'draw', countdown, winners: pick(ids, winners), now: Date.now() });
      latest.current.buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    }, seconds * 1000);
    return () => {
      clearInterval(ticks);
      clearTimeout(end);
    };
  }, [round.phase, round.countdown, seconds, winners]);

  const lift = ({ nativeEvent }: GestureResponderEvent) =>
    dispatch({ type: 'up', ids: list(nativeEvent.changedTouches).map((touch) => touch.id), rules });

  const touchHandlers = {
    onTouchStart: ({ nativeEvent }: GestureResponderEvent) => {
      dispatch({
        type: 'down',
        touches: list(nativeEvent.changedTouches),
        active: list(nativeEvent.touches).map((touch) => touch.id),
        rules,
        now: Date.now(),
      });
      if (round.phase !== 'result') buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    },
    onTouchMove: ({ nativeEvent }: GestureResponderEvent) =>
      dispatch({ type: 'move', touches: list(nativeEvent.changedTouches) }),
    onTouchEnd: lift,
    onTouchCancel: lift,
  };

  return { round, touchHandlers };
}
