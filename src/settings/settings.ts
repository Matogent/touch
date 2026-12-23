import type { Rules } from '../game/round.ts';

export type Settings = Rules & { seconds: number; vibrations: boolean };

export const defaultSettings: Settings = { winners: 1, players: null, seconds: 3, vibrations: true };

export const SECONDS = { min: 1, max: 10 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Change le nombre de gagnants ; un nombre de joueurs fixe suit pour garder un perdant. */
export function setWinners(settings: Settings, winners: number, maxPlayers: number): Settings {
  const next = clamp(winners, 1, maxPlayers - 1);
  const players = settings.players === null ? null : Math.max(settings.players, next + 1);
  return { ...settings, winners: next, players };
}

/** Change le nombre de joueurs ; s'il ne reste plus de perdant, on repasse en automatique. */
export function setPlayers(settings: Settings, players: number, maxPlayers: number): Settings {
  return { ...settings, players: players > settings.winners ? Math.min(players, maxPlayers) : null };
}

export function setSeconds(settings: Settings, seconds: number): Settings {
  return { ...settings, seconds: clamp(seconds, SECONDS.min, SECONDS.max) };
}

/** Relit des réglages enregistrés sans leur faire confiance. */
export function parseSettings(json: string | null, maxPlayers: number): Settings {
  if (!json) return defaultSettings;
  let raw: Partial<Record<keyof Settings, unknown>> | null;
  try {
    raw = JSON.parse(json);
  } catch {
    return defaultSettings;
  }
  if (typeof raw !== 'object' || raw === null) return defaultSettings;

  let settings: Settings = { ...defaultSettings, vibrations: raw.vibrations !== false };
  if (Number.isInteger(raw.seconds)) settings = setSeconds(settings, raw.seconds as number);
  if (Number.isInteger(raw.winners)) settings = setWinners(settings, raw.winners as number, maxPlayers);
  if (Number.isInteger(raw.players)) settings = setPlayers(settings, raw.players as number, maxPlayers);
  return settings;
}

export function describeRules({ winners, players }: Rules): string {
  const who = winners === 1 ? '1 gagnant' : `${winners} gagnants`;
  return players === null ? `${who} parmi les doigts posés` : `${who} sur ${players} joueurs`;
}
