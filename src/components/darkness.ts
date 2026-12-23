import type { Phase } from '../game/round';

/** À quel point la salle est éteinte à chaque étape. */
export const darkness: Record<Phase, number> = { waiting: 0.25, counting: 0.5, result: 0.9 };
