import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import type { Positions } from '../game/positions';
import type { Finger, Phase } from '../game/round';
import { colors, fingerColor } from '../theme';

const DISC = 112;
const RING = DISC * 2;

type Props = {
  finger: Finger;
  positions: Positions;
  phase: Phase;
  countdown: number;
  seconds: number;
  won: boolean;
  reduceMotion: boolean;
};

/** Le disque sous un doigt. Un anneau se referme dessus pendant le compte à rebours. */
export const FingerDisc = memo(function FingerDisc({ finger, positions, phase, countdown, seconds, won, reduceMotion }: Props) {
  const color = fingerColor(finger.color);
  const place = useRef(new Animated.ValueXY({ x: finger.x, y: finger.y })).current;
  const scale = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const ring = useRef(new Animated.Value(0)).current;

  useEffect(() => positions.follow(finger.id, (x, y) => place.setValue({ x, y })), [positions, finger.id, place]);

  useEffect(() => {
    if (phase === 'result') {
      Animated.parallel([
        Animated.spring(scale, { toValue: won ? 1.45 : 0.6, friction: 5, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: won ? 1 : 0, duration: 250, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start();
    }
  }, [phase, won, scale, opacity]);

  useEffect(() => {
    ring.setValue(0);
    if (phase !== 'counting') return;
    const closing = Animated.timing(ring, {
      toValue: 1,
      duration: seconds * 1000,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    closing.start();
    return () => closing.stop();
  }, [phase, countdown, seconds, ring]);

  return (
    <Animated.View style={[styles.anchor, { transform: place.getTranslateTransform() }]}>
      {phase === 'counting' && (
        <Animated.View
          style={[
            styles.ring,
            {
              borderColor: color,
              transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1, DISC / RING] }) }],
            },
          ]}
        />
      )}
      <Animated.View
        style={[
          styles.disc,
          {
            backgroundColor: color,
            borderColor: phase === 'result' && won ? colors.paper : color,
            opacity,
            transform: [{ scale }],
          },
        ]}
      />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 0, top: 0 },
  disc: { position: 'absolute', left: -DISC / 2, top: -DISC / 2, width: DISC, height: DISC, borderRadius: DISC / 2, borderWidth: 7 },
  ring: { position: 'absolute', left: -RING / 2, top: -RING / 2, width: RING, height: RING, borderRadius: RING / 2, borderWidth: 5 },
});
