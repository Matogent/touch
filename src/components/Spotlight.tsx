import { memo, useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

import type { Positions } from '../game/positions';
import type { Finger, Phase } from '../game/round';
import { colors, fingerColor, fonts } from '../theme';

const SIZE = 184;
/** Plus petit quand les joueurs sont nombreux. */
const COMPACT = 112;

type Props = {
  finger: Finger;
  positions: Positions;
  phase: Phase;
  won: boolean;
  /** Numéro du joueur, écrit au milieu d'une lumière plus petite. */
  label?: string;
  reduceMotion: boolean;
};

/** Le projecteur braqué sur un doigt. Il vacille pendant le compte à rebours, puis s'éteint ou grandit. */
export const Spotlight = memo(function Spotlight({ finger, positions, phase, won, label, reduceMotion }: Props) {
  const size = label ? COMPACT : SIZE;
  const place = useRef(new Animated.ValueXY({ x: finger.x, y: finger.y })).current;
  const scale = useRef(new Animated.Value(reduceMotion ? 1 : 0.6)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => positions.follow(finger.id, (x, y) => place.setValue({ x, y })), [positions, finger.id, place]);

  useEffect(() => {
    const toValue = phase === 'result' && won ? (label ? 1.3 : 1.35) : 1;
    Animated.spring(scale, { toValue, friction: 6, tension: 90, useNativeDriver: true }).start();
  }, [phase, won, label, scale]);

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
        style={[
          styles.light,
          { left: -size / 2, top: -size / 2, width: size, height: size, borderRadius: size / 2 },
          { borderWidth: label ? 14 : 26, borderColor: fingerColor(finger.color), opacity, transform: [{ scale }] },
        ]}
      >
        {label && <Text style={styles.label}>{label}</Text>}
      </Animated.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 0, top: 0 },
  light: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bulb,
  },
  label: { fontFamily: fonts.title, fontSize: 48, lineHeight: 56, color: colors.shade },
});
