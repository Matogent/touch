import { useFonts } from 'expo-font';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MAX_FINGERS } from './src/game/round';
import { GameScreen } from './src/GameScreen';
import { useSettings } from './src/settings/useSettings';
import { colors } from './src/theme';
import { isIPhone, setUpWeb } from './src/web';

setUpWeb();

// L'écran d'un iPhone suit 5 doigts au maximum ; au-delà, iOS les annule tous.
const maxPlayers = isIPhone ? 5 : MAX_FINGERS;

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Unbounded_400Regular: require('./assets/fonts/Unbounded_400Regular.ttf'),
    Unbounded_700Bold: require('./assets/fonts/Unbounded_700Bold.ttf'),
  });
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
