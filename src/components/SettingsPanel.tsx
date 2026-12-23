import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SECONDS, setPlayers, setSeconds, setWinners, type Settings } from '../settings/settings';
import { colors, fingerColors, fonts } from '../theme';
import { Stepper } from './Stepper';

type Props = {
  visible: boolean;
  settings: Settings;
  maxPlayers: number;
  onChange: (settings: Settings) => void;
  onClose: () => void;
};

export function SettingsPanel({ visible, settings, maxPlayers, onChange, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { winners, players, seconds, vibrations } = settings;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={[styles.panel, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title} accessibilityRole="header">
            Réglages
          </Text>
          <Stepper
            label="Gagnants"
            hint="Combien de doigts sont tirés au sort."
            value={String(winners)}
            onLess={winners > 1 ? () => onChange(setWinners(settings, winners - 1, maxPlayers)) : undefined}
            onMore={
              winners < maxPlayers - 1 ? () => onChange(setWinners(settings, winners + 1, maxPlayers)) : undefined
            }
          />
          <Stepper
            label="Joueurs"
            hint={
              players === null
                ? 'Le tirage part avec tous les doigts posés.'
                : `Le tirage attend exactement ${players} doigts.`
            }
            value={players === null ? 'Auto' : String(players)}
            onLess={players !== null ? () => onChange(setPlayers(settings, players - 1, maxPlayers)) : undefined}
            onMore={
              players !== maxPlayers
                ? () => onChange(setPlayers(settings, (players ?? winners) + 1, maxPlayers))
                : undefined
            }
          />
          <Stepper
            label="Compte à rebours"
            hint="Il repart à zéro si un doigt arrive ou s'en va."
            value={`${seconds} s`}
            onLess={seconds > SECONDS.min ? () => onChange(setSeconds(settings, seconds - 1)) : undefined}
            onMore={seconds < SECONDS.max ? () => onChange(setSeconds(settings, seconds + 1)) : undefined}
          />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Vibrations</Text>
            <Switch
              accessibilityLabel="Vibrations"
              value={vibrations}
              onValueChange={(value) => onChange({ ...settings, vibrations: value })}
              trackColor={{ false: colors.dusk, true: fingerColors[2] }}
              thumbColor={colors.paper}
            />
          </View>
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          onPress={onClose}
          style={({ pressed }) => [styles.done, pressed && styles.pressed]}
        >
          <Text style={styles.doneText}>Jouer</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: colors.night, paddingHorizontal: 24, gap: 16 },
  content: { gap: 32, paddingBottom: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontFamily: fonts.title, fontSize: 30, color: colors.paper },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontFamily: fonts.title, fontSize: 18, color: colors.paper },
  done: {
    height: 64,
    borderRadius: 32,
    backgroundColor: fingerColors[1],
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  pressed: { transform: [{ scale: 0.98 }] },
  doneText: { fontFamily: fonts.title, fontSize: 18, color: colors.ink },
});
