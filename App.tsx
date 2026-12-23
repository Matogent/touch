import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { GameScreen } from './src/GameScreen';
import { useSettings } from './src/settings/useSettings';
import { colors } from './src/theme';
import { endIntro, setUpWeb } from './src/web';

setUpWeb();

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Limelight_400Regular: require('./assets/fonts/Limelight_400Regular.ttf'),
    Figtree_500Medium: require('./assets/fonts/Figtree_500Medium.ttf'),
    Figtree_700Bold: require('./assets/fonts/Figtree_700Bold.ttf'),
  });
  const [settings, setSettings] = useSettings();
  const ready = settings !== null && (fontsLoaded || fontError !== null);

  useEffect(() => {
    if (ready) endIntro();
  }, [ready]);

  return (
    <SafeAreaProvider style={{ backgroundColor: colors.shade }}>
      {settings && ready ? (
        <GameScreen settings={settings} onSettings={setSettings} />
      ) : (
        <View style={{ flex: 1, backgroundColor: colors.shade }} />
      )}
    </SafeAreaProvider>
  );
}
