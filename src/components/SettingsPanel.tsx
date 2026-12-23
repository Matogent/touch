import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SECONDS, setPlayers, setSeconds, setWinners, type Settings } from '../settings/settings';
import { colors, fingerColor, fonts } from '../theme';
import { Stepper } from './Stepper';

type Props = {
  visible: boolean;
  settings: Settings;
  onChange: (settings: Settings) => void;
  onClose: () => void;
};

export function SettingsPanel({ visible, settings, onChange, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { winners, players, seconds, vibrations, tap } = settings;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={[styles.panel, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title} accessibilityRole="header">
            Réglages
          </Text>
          <Stepper
            label="Gagnants"
            hint={tap ? 'Combien de joueurs sont tirés au sort.' : 'Combien de doigts sont tirés au sort.'}
            value={String(winners)}
            onLess={winners > 1 ? () => onChange(setWinners(settings, winners - 1)) : undefined}
            onMore={() => onChange(setWinners(settings, winners + 1))}
          />
          {!tap && (
            <Stepper
              label="Joueurs"
              hint={
                players === null
                  ? 'Le tirage part avec tous les doigts posés.'
                  : `Le tirage attend exactement ${players} doigts.`
              }
              value={players === null ? 'Auto' : String(players)}
              onLess={players !== null ? () => onChange(setPlayers(settings, players - 1)) : undefined}
              onMore={() => onChange(setPlayers(settings, (players ?? winners) + 1))}
            />
          )}
          <Stepper
            label="Compte à rebours"
            hint={tap ? 'Il démarre quand vous appuyez sur GO.' : "Il repart à zéro si un doigt arrive ou s'en va."}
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
              trackColor={{ false: colors.shade, true: fingerColor(0) }}
              thumbColor={vibrations ? colors.shade : colors.light}
              // Le navigateur ignore thumbColor quand l'interrupteur est allumé.
              {...{ activeThumbColor: colors.shade }}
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
  panel: { flex: 1, backgroundColor: colors.curtain, paddingHorizontal: 24, gap: 16 },
  content: { gap: 32, paddingBottom: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontFamily: fonts.title, fontSize: 36, color: colors.light },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontFamily: fonts.bold, fontSize: 18, color: colors.light },
  done: {
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.light,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  pressed: { transform: [{ scale: 0.98 }] },
  doneText: { fontFamily: fonts.bold, fontSize: 18, color: colors.shade },
});
