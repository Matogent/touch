import type { CSSProperties } from 'react';

import type { Phase } from '../game/round';
import { colors } from '../theme';
import { darkness } from './darkness';

/** Version navigateur : le rideau n'est dessiné qu'une fois, seule l'opacité de l'ombre change. */
export function Curtain({ phase }: { phase: Phase }) {
  return (
    <div style={curtain}>
      <div style={{ ...dark, opacity: darkness[phase] }} />
    </div>
  );
}

const { shade, curtain: velvet, fold } = colors;

const curtain: CSSProperties = {
  position: 'absolute',
  inset: 0,
  backgroundImage: `linear-gradient(transparent 60%, #25030a), repeating-linear-gradient(90deg, ${shade} 0, ${velvet} 22px, ${fold} 32px, ${velvet} 48px, ${shade} 65px)`,
};

const dark: CSSProperties = {
  position: 'absolute',
  inset: 0,
  backgroundColor: colors.dark,
  transition: 'opacity 500ms',
  willChange: 'opacity',
};
