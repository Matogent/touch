import type { Rules } from '../game/round.ts';

export type Settings = Rules & {
  seconds: number;
  vibrations: boolean;
  /** Un toucher pose un joueur numéroté, sans garder le doigt : pour jouer à plus que l'écran ne suit de doigts. */
  tap: boolean;
};

export const defaultSettings: Settings = { winners: 1, players: null, seconds: 3, vibrations: true, tap: false };

export const SECONDS = { min: 1, max: 10 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Change le nombre de gagnants ; un nombre de joueurs fixe suit pour garder un perdant. */
export function setWinners(settings: Settings, winners: number): Settings {
  const next = Math.max(1, winners);
  const players = settings.players === null ? null : Math.max(settings.players, next + 1);
  return { ...settings, winners: next, players };
}

/** Change le nombre de joueurs ; s'il ne reste plus de perdant, on repasse en automatique. */
export function setPlayers(settings: Settings, players: number): Settings {
  return { ...settings, players: players > settings.winners ? players : null };
}

export function setSeconds(settings: Settings, seconds: number): Settings {
  return { ...settings, seconds: clamp(seconds, SECONDS.min, SECONDS.max) };
}

/** Relit des réglages enregistrés sans leur faire confiance. */
export function parseSettings(json: string | null): Settings {
  if (!json) return defaultSettings;
  let raw: Partial<Record<keyof Settings, unknown>> | null;
  try {
    raw = JSON.parse(json);
  } catch {
    return defaultSettings;
  }
  if (typeof raw !== 'object' || raw === null) return defaultSettings;

  let settings: Settings = { ...defaultSettings, vibrations: raw.vibrations !== false, tap: raw.tap === true };
  if (Number.isInteger(raw.seconds)) settings = setSeconds(settings, raw.seconds as number);
  if (Number.isInteger(raw.winners)) settings = setWinners(settings, raw.winners as number);
  if (Number.isInteger(raw.players)) settings = setPlayers(settings, raw.players as number);
  return settings;
}

export function describeRules({ winners, players }: Rules): string {
  const who = winners === 1 ? '1 gagnant' : `${winners} gagnants`;
  return players === null ? `${who} parmi les doigts posés` : `${who} sur ${players} joueurs`;
}

/** Avec les joueurs posés d'un toucher, c'est GO qui lance le tirage, pas un nombre de joueurs. */
export const tapRules = ({ winners }: Rules): Rules => ({ winners, players: null });
