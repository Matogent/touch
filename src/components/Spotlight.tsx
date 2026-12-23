import { memo, useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

import type { Positions } from '../game/positions';
import type { Finger, Phase } from '../game/round';
import { colors, fingerColor } from '../theme';

const SIZE = 184;

type Props = {
  finger: Finger;
  positions: Positions;
  phase: Phase;
  won: boolean;
  reduceMotion: boolean;
};

/** Le projecteur braqué sur un doigt. Il vacille pendant le compte à rebours, puis s'éteint ou grandit. */
export const Spotlight = memo(function Spotlight({ finger, positions, phase, won, reduceMotion }: Props) {
  const place = useRef(new Animated.ValueXY({ x: finger.x, y: finger.y })).current;
  const scale = useRef(new Animated.Value(reduceMotion ? 1 : 0.6)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => positions.follow(finger.id, (x, y) => place.setValue({ x, y })), [positions, finger.id, place]);

  useEffect(() => {
    const toValue = phase === 'result' && won ? 1.35 : 1;
    Animated.spring(scale, { toValue, friction: 6, tension: 90, useNativeDriver: true }).start();
  }, [phase, won, scale]);

  useEffect(() => {
    const fade = (toValue: number, duration: number) =>
      Animated.timing(opacity, { toValue, duration, useNativeDriver: true });
    const light =
      phase === 'counting' && !reduceMotion
        ? Animated.loop(Animated.sequence([fade(0.6, 500), fade(1, 500)]))
        : fade(phase === 'result' && !won ? 0 : 1, 300);
    light.start();
    return () => light.stop();
  }, [phase, won, reduceMotion, opacity]);

  return (
    <Animated.View style={[styles.anchor, { transform: place.getTranslateTransform() }]}>
      <Animated.View
        style={[styles.light, { borderColor: fingerColor(finger.color), opacity, transform: [{ scale }] }]}
      />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 0, top: 0 },
  light: {
    position: 'absolute',
    left: -SIZE / 2,
    top: -SIZE / 2,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 26,
    backgroundColor: colors.bulb,
  },
});
