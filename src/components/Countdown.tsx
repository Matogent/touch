import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors, fonts } from '../theme';

/** Les secondes restantes. À remonter (avec `key`) à chaque nouveau départ. */
export function Countdown({ seconds, compact = false }: { seconds: number; compact?: boolean }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    const ticks = setInterval(() => setLeft((value) => Math.max(1, value - 1)), 1000);
    return () => clearInterval(ticks);
  }, []);

  return <Text style={[styles.number, compact && styles.compact]}>{left}</Text>;
}

const styles = StyleSheet.create({
  number: { fontFamily: fonts.title, fontSize: 96, lineHeight: 108, color: colors.light, textAlign: 'center' },
  compact: { fontSize: 72, lineHeight: 80 },
});
