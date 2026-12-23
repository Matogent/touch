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
    Limelight_400Regular: require('./assets/fonts/Limelight_400Regular.ttf'),
    Figtree_500Medium: require('./assets/fonts/Figtree_500Medium.ttf'),
    Figtree_700Bold: require('./assets/fonts/Figtree_700Bold.ttf'),
  });
  const [settings, setSettings] = useSettings();

  return (
    <SafeAreaProvider style={{ backgroundColor: colors.shade }}>
      {settings && (fontsLoaded || fontError) ? (
        <GameScreen settings={settings} onSettings={setSettings} />
      ) : (
        <View style={{ flex: 1, backgroundColor: colors.shade }} />
      )}
    </SafeAreaProvider>
  );
}
