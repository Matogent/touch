import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Countdown } from './components/Countdown';
import { Curtain } from './components/Curtain';
import { SettingsPanel } from './components/SettingsPanel';
import { Spotlight } from './components/Spotlight';
import { TouchSurface } from './components/TouchSurface';
import { messagePlace } from './game/messagePlace';
import type { Round } from './game/round';
import { useRound } from './game/useRound';
import { describeRules, type Settings } from './settings/settings';
import { colors, fonts } from './theme';

type Props = { settings: Settings; onSettings: (settings: Settings) => void };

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

export function GameScreen({ settings, onSettings }: Props) {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { round, positions, touchHandlers } = useRound(settings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => subscription.remove();
  }, []);

  const { title, detail } = message(round, settings);
  const winnersY = round.fingers.filter((finger) => round.winners.includes(finger.id)).map((finger) => finger.y);
  const top = height * messagePlace(winnersY, height);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <TouchSurface handlers={touchHandlers}>
        <View style={styles.layer}>
          <Curtain phase={round.phase} />
          {round.fingers.map((finger) => (
            <Spotlight
              key={`${round.number}-${finger.id}`}
              finger={finger}
              positions={positions}
              phase={round.phase}
              won={round.winners.includes(finger.id)}
              reduceMotion={reduceMotion}
            />
          ))}
          <View style={[styles.message, { top }]}>
            <View style={styles.texts} accessibilityLiveRegion="polite">
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.detail}>{detail}</Text>
            </View>
            {round.phase === 'counting' && <Countdown key={round.countdown} seconds={settings.seconds} />}
          </View>
        </View>
      </TouchSurface>

      {round.touching.length === 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setSettingsOpen(true)}
          style={({ pressed }) => [
            styles.settings,
            { bottom: insets.bottom + 24 },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.settingsText}>Réglages</Text>
        </Pressable>
      )}

      <SettingsPanel
        visible={settingsOpen}
        settings={settings}
        onChange={onSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.shade, overflow: 'hidden' },
  // Tous les doigts doivent viser la surface, jamais une lumière ou un texte.
  layer: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  message: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 20, gap: 16, zIndex: 3 },
  texts: { gap: 8 },
  title: { fontFamily: fonts.title, fontSize: 40, lineHeight: 48, color: colors.light, textAlign: 'center' },
  detail: { fontFamily: fonts.text, fontSize: 17, lineHeight: 24, color: colors.glow, textAlign: 'center' },
  settings: {
    position: 'absolute',
    alignSelf: 'center',
    height: 56,
    paddingHorizontal: 28,
    borderRadius: 28,
    backgroundColor: colors.light,
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.96 }] },
  settingsText: { fontFamily: fonts.bold, fontSize: 16, color: colors.shade },
});
