import { StyleSheet, View } from 'react-native';

import type { Phase } from '../game/round';
import { colors } from '../theme';
import { darkness } from './darkness';

const folds = Array.from({ length: 12 }, (_, index) => (index % 2 ? colors.curtain : colors.shade));

/** Le rideau du fond, et la salle qui s'éteint au tirage. */
export function Curtain({ phase }: { phase: Phase }) {
  return (
    <View style={styles.curtain}>
      {folds.map((backgroundColor, index) => (
        <View key={index} style={{ flex: 1, backgroundColor }} />
      ))}
      <View style={[styles.dark, { opacity: darkness[phase] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  curtain: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  dark: { ...StyleSheet.absoluteFill, backgroundColor: colors.dark },
});
