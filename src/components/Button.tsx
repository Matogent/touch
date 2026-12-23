import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fingerColor, fonts } from '../theme';

type Props = { text: string; onPress: () => void; main?: boolean; disabled?: boolean };

/** Bouton du bas de l'écran. `main` : l'action qui fait avancer la partie. */
export function Button({ text, onPress, main = false, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        main && styles.main,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.text, main && styles.mainText]}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    paddingHorizontal: 24,
    borderRadius: 28,
    backgroundColor: colors.light,
    justifyContent: 'center',
  },
  main: { paddingHorizontal: 40, backgroundColor: fingerColor(0) },
  disabled: { opacity: 0.35 },
  pressed: { transform: [{ scale: 0.96 }] },
  text: { fontFamily: fonts.bold, fontSize: 16, color: colors.shade },
  mainText: { fontSize: 20 },
});
