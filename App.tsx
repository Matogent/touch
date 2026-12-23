import { Unbounded_400Regular } from '@expo-google-fonts/unbounded/400Regular';
import { Unbounded_700Bold } from '@expo-google-fonts/unbounded/700Bold';
import { useFonts } from 'expo-font';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MAX_FINGERS } from './src/game/round';
import { GameScreen } from './src/GameScreen';
import { useSettings } from './src/settings/useSettings';
import { colors } from './src/theme';

// L'écran d'un iPhone suit 5 doigts au maximum ; au-delà, iOS les annule tous.
const maxPlayers = Platform.OS === 'ios' && !Platform.isPad ? 5 : MAX_FINGERS;

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Unbounded_400Regular, Unbounded_700Bold });
  const [settings, setSettings] = useSettings(maxPlayers);

  return (
    <SafeAreaProvider style={{ backgroundColor: colors.night }}>
      {settings && (fontsLoaded || fontError) ? (
        <GameScreen settings={settings} maxPlayers={maxPlayers} onSettings={setSettings} />
      ) : (
        <View style={{ flex: 1, backgroundColor: colors.night }} />
      )}
    </SafeAreaProvider>
  );
}
