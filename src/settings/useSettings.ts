import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { defaultSettings, parseSettings, type Settings } from './settings';

const KEY = 'touch.settings';

/** Réglages gardés sur le téléphone. `null` tant qu'ils ne sont pas relus. */
export function useSettings(maxPlayers: number) {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((json) => setSettings(parseSettings(json, maxPlayers)))
      .catch(() => setSettings(defaultSettings));
  }, [maxPlayers]);

  const update = useCallback((next: Settings) => {
    setSettings(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {
      // Sans stockage, les réglages valent quand même jusqu'à la fermeture de l'app.
    });
  }, []);

  return [settings, update] as const;
}
