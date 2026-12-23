import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions } from 'react-native';

import type { Finger } from '../game/round';
import { fingerColors } from '../theme';

const SIZE = 100;

/** La couleur du gagnant se répand depuis son doigt et remplit l'écran. */
export function Flood({ finger, reduceMotion }: { finger: Finger; reduceMotion: boolean }) {
  const { width, height } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 200 : 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress, reduceMotion]);

  // Rayon nécessaire pour atteindre le coin le plus éloigné, avec un peu de marge.
  const reach = Math.hypot(Math.max(finger.x, width - finger.x), Math.max(finger.y, height - finger.y));
  const full = (reach * 2.1) / SIZE;

  return (
    <Animated.View
      style={[
        styles.flood,
        {
          backgroundColor: fingerColors[finger.color],
          left: finger.x - SIZE / 2,
          top: finger.y - SIZE / 2,
          opacity: reduceMotion ? progress : 1,
          transform: [
            { scale: reduceMotion ? full : progress.interpolate({ inputRange: [0, 1], outputRange: [1, full] }) },
          ],
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  flood: { position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2 },
});
