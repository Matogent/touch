import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import type { Finger, Phase } from '../game/round';
import { colors, fingerColors } from '../theme';

export const DISC = 112;
const RING = DISC * 2;

type Props = {
  finger: Finger;
  phase: Phase;
  countdown: number;
  seconds: number;
  won: boolean;
  reduceMotion: boolean;
};

/** Le disque sous un doigt. Un anneau se referme dessus pendant le compte à rebours. */
export function FingerDisc({ finger, phase, countdown, seconds, won, reduceMotion }: Props) {
  const color = fingerColors[finger.color];
  const scale = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const ring = useRef(new Animated.Value(0)).current;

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
    <>
      {phase === 'counting' && (
        <Animated.View
          style={[
            styles.ring,
            {
              borderColor: color,
              left: finger.x - RING / 2,
              top: finger.y - RING / 2,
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
            left: finger.x - DISC / 2,
            top: finger.y - DISC / 2,
            opacity,
            transform: [{ scale }],
          },
        ]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  disc: { position: 'absolute', width: DISC, height: DISC, borderRadius: DISC / 2, borderWidth: 7 },
  ring: { position: 'absolute', width: RING, height: RING, borderRadius: RING / 2, borderWidth: 5 },
});
