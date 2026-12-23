import { useFonts } from 'expo-font';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { GameScreen } from './src/GameScreen';
import { useSettings } from './src/settings/useSettings';
import { colors } from './src/theme';
import { setUpWeb } from './src/web';

setUpWeb();

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Unbounded_400Regular: require('./assets/fonts/Unbounded_400Regular.ttf'),
    Unbounded_700Bold: require('./assets/fonts/Unbounded_700Bold.ttf'),
  });
  const [settings, setSettings] = useSettings();

  return (
    <SafeAreaProvider style={{ backgroundColor: colors.night }}>
      {settings && (fontsLoaded || fontError) ? (
        <GameScreen settings={settings} onSettings={setSettings} />
      ) : (
        <View style={{ flex: 1, backgroundColor: colors.night }} />
      )}
    </SafeAreaProvider>
  );
}
