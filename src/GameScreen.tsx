import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from './components/Button';
import { Countdown } from './components/Countdown';
import { Curtain } from './components/Curtain';
import { SettingsPanel } from './components/SettingsPanel';
import { Spotlight } from './components/Spotlight';
import { TouchSurface } from './components/TouchSurface';
import { messagePlace } from './game/messagePlace';
import { canDraw, type Round } from './game/round';
import { useRound } from './game/useRound';
import { describeRules, tapRules, type Settings } from './settings/settings';
import { colors, fonts } from './theme';

type Props = { settings: Settings; onSettings: (settings: Settings) => void };

function fingerMessage({ phase, fingers, winners, touching }: Round, rules: Settings): { title: string; detail: string } {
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

/** « 3 », « 3 et 7 » ou « 3, 5 et 7 ». */
const list = (numbers: number[]) =>
  numbers.length < 2 ? numbers.join('') : `${numbers.slice(0, -1).join(', ')} et ${numbers[numbers.length - 1]}`;

function tapMessage({ phase, fingers, winners }: Round, rules: Settings): { title: string; detail: string } {
  if (phase === 'result') {
    const numbers = fingers.flatMap((finger, index) => (winners.includes(finger.id) ? [index + 1] : []));
    return {
      title: numbers.length === 1 ? `Le ${list(numbers)} gagne !` : `${list(numbers)} gagnent !`,
      detail: 'Rejouer garde les mêmes numéros',
    };
  }
  if (fingers.length === 0) return { title: 'Touchez l’écran', detail: 'Un toucher pose un joueur numéroté' };
  const missing = rules.winners + 1 - fingers.length;
  return {
    title: fingers.length > 1 ? `${fingers.length} joueurs` : '1 joueur',
    detail: missing > 0 ? `Encore ${missing} au minimum` : describeRules(tapRules(rules)).replace('doigts posés', 'joueurs'),
  };
}

export function GameScreen({ settings, onSettings }: Props) {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { tap } = settings;
  const { round, positions, touchHandlers, controls } = useRound(settings, {
    left: 58,
    right: width - 58,
    top: insets.top + 178,
    bottom: height - insets.bottom - 148,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => subscription.remove();
  }, []);

  const { title, detail } = tap ? tapMessage(round, settings) : fingerMessage(round, settings);
  const winnersY = round.fingers.filter((finger) => round.winners.includes(finger.id)).map((finger) => finger.y);
  // Avec des joueurs posés partout, le message garde le haut de l'écran, qui leur est interdit.
  const top = tap ? insets.top + 20 : height * messagePlace(winnersY, height);
  const counting = round.phase === 'counting';

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <TouchSurface handlers={touchHandlers}>
        <View style={styles.layer}>
          <Curtain phase={round.phase} />
          {round.fingers.map((finger, index) => (
            <Spotlight
              key={`${round.number}-${finger.id}`}
              finger={finger}
              positions={positions}
              phase={round.phase}
              won={round.winners.includes(finger.id)}
              label={tap ? String(index + 1) : undefined}
              reduceMotion={reduceMotion}
            />
          ))}
          <View style={[styles.message, { top }]}>
            {!(tap && counting) && (
              <View style={styles.texts} accessibilityLiveRegion="polite">
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.detail}>{detail}</Text>
              </View>
            )}
            {counting && <Countdown key={round.countdown} seconds={settings.seconds} compact={tap} />}
          </View>
        </View>
      </TouchSurface>

      {round.touching.length === 0 && (
        <View style={[styles.buttons, { bottom: insets.bottom + 24 }]}>
          {!tap || round.fingers.length === 0 ? (
            <>
              <Button text="Réglages" onPress={() => setSettingsOpen(true)} />
              <Button
                text={tap ? 'Mode doigts' : '6 joueurs ou +'}
                onPress={() => {
                  controls.clear();
                  onSettings({ ...settings, tap: !tap });
                }}
              />
            </>
          ) : round.phase === 'result' ? (
            <>
              <Button text="Effacer" onPress={controls.clear} />
              <Button text="Rejouer" main onPress={controls.again} />
            </>
          ) : (
            <>
              <Button text="Annuler" onPress={controls.undo} />
              {/* GO garde sa place pendant le compte à rebours : un double appui ne doit pas annuler. */}
              <Button
                text="GO"
                main
                disabled={counting || !canDraw(round.fingers.length, tapRules(settings))}
                onPress={controls.go}
              />
            </>
          )}
        </View>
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
  buttons: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'center', gap: 12 },
});
