import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FingerDisc } from './components/FingerDisc';
import { Flood } from './components/Flood';
import { SettingsPanel } from './components/SettingsPanel';
import type { Round } from './game/round';
import { useRound } from './game/useRound';
import { describeRules, type Settings } from './settings/settings';
import { colors, fonts } from './theme';

type Props = { settings: Settings; maxPlayers: number; onSettings: (settings: Settings) => void };

function message({ phase, fingers, winners, touching }: Round, rules: Settings): { title: string; detail: string } {
  if (phase === 'result') {
    return {
      title: winners.length === 1 ? 'Gagné !' : `${winners.length} gagnants !`,
      detail: touching.length > 0 ? 'Levez tous les doigts pour rejouer' : 'Reposez vos doigts pour rejouer',
    };
  }
  if (phase === 'counting') return { title: 'Ne bougez plus', detail: describeRules(rules) };
  if (fingers.length === 0) return { title: 'Posez vos doigts', detail: describeRules(rules) };

  const missing = (rules.players ?? Math.max(2, rules.winners + 1)) - fingers.length;
  const count = Math.abs(missing);
  const plural = count > 1 ? 'doigts' : 'doigt';
  return {
    title: missing > 0 ? `Encore ${count} ${plural}` : `${count} ${plural} de trop`,
    detail: describeRules(rules),
  };
}

export function GameScreen({ settings, maxPlayers, onSettings }: Props) {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { round, touchHandlers } = useRound(settings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => subscription.remove();
  }, []);

  const { title, detail } = message(round, settings);
  const soleWinner =
    round.phase === 'result' && round.winners.length === 1
      ? round.fingers.find((finger) => finger.id === round.winners[0])
      : undefined;
  const textColor = soleWinner ? colors.ink : colors.paper;

  return (
    <View style={styles.screen}>
      <StatusBar style={soleWinner ? 'dark' : 'light'} />

      <View style={[StyleSheet.absoluteFill, webSurface]} testID="surface" {...touchHandlers}>
        <View style={styles.layer}>
          {soleWinner && <Flood key={round.number} finger={soleWinner} reduceMotion={reduceMotion} />}
          <View style={styles.message} accessibilityLiveRegion="polite">
            <Text style={[styles.title, { color: textColor }]}>{title}</Text>
            <Text style={[styles.detail, { color: soleWinner ? colors.ink : colors.mist }]}>{detail}</Text>
          </View>
          {round.fingers.map((finger) => (
            <FingerDisc
              key={`${round.number}-${finger.id}`}
              finger={finger}
              phase={round.phase}
              countdown={round.countdown}
              seconds={settings.seconds}
              won={round.winners.includes(finger.id)}
              reduceMotion={reduceMotion}
            />
          ))}
        </View>
      </View>

      {round.touching.length === 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setSettingsOpen(true)}
          style={({ pressed }) => [
            styles.settings,
            { bottom: insets.bottom + 24, borderColor: textColor },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.settingsText, { color: textColor }]}>Réglages</Text>
        </Pressable>
      )}

      <SettingsPanel
        visible={settingsOpen}
        settings={settings}
        maxPlayers={maxPlayers}
        onChange={onSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}

// Sur le web, empêche le navigateur de prendre les doigts pour un défilement ou un zoom.
const webSurface = Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as ViewStyle) : null;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, overflow: 'hidden' },
  // Tous les doigts doivent viser la surface, jamais un disque ou un texte.
  layer: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  message: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontFamily: fonts.title, fontSize: 32, lineHeight: 42, textAlign: 'center' },
  detail: { fontFamily: fonts.text, fontSize: 15, lineHeight: 24, textAlign: 'center' },
  settings: {
    position: 'absolute',
    alignSelf: 'center',
    height: 56,
    paddingHorizontal: 28,
    borderRadius: 28,
    borderWidth: 2,
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.96 }] },
  settingsText: { fontFamily: fonts.title, fontSize: 15 },
});
