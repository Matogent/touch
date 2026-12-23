import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';

type Props = {
  label: string;
  hint: string;
  value: string;
  onLess?: () => void;
  onMore?: () => void;
};

/** Un réglage chiffré. Un bouton sans action est désactivé. */
export function Stepper({ label, hint, value, onLess, onMore }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.hint}>{hint}</Text>
      <View style={styles.controls}>
        <StepButton sign="−" name={`${label}, moins`} onPress={onLess} />
        <Text style={styles.value} accessibilityLiveRegion="polite">
          {value}
        </Text>
        <StepButton sign="+" name={`${label}, plus`} onPress={onMore} />
      </View>
    </View>
  );
}

function StepButton({ sign, name, onPress }: { sign: string; name: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.button, !onPress && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={styles.sign}>{sign}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { gap: 4 },
  label: { fontFamily: fonts.title, fontSize: 18, color: colors.paper },
  hint: { fontFamily: fonts.text, fontSize: 13, lineHeight: 20, color: colors.mist },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  value: { fontFamily: fonts.title, fontSize: 32, color: colors.paper },
  button: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.dusk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },
  pressed: { transform: [{ scale: 0.92 }] },
  sign: { fontFamily: fonts.title, fontSize: 24, lineHeight: 30, color: colors.paper },
});
