import { memo, useLayoutEffect, useRef, type CSSProperties } from 'react';

import type { Positions } from '../game/positions';
import type { Finger, Phase } from '../game/round';
import { colors, fingerColor, fonts } from '../theme';

const SIZE = 200;
/** Plus petit quand les joueurs sont nombreux. */
const COMPACT = 116;
/** Longueur du faisceau avant mise à l'échelle. */
const BEAM = 1000;
/** Les lampes sont accrochées un peu au-dessus de l'écran. */
const LAMP_Y = -30;
/** Où est accrochée chaque lampe, en part de la largeur de l'écran. */
const LAMPS = [0.12, 0.88, 0.5, 0.3, 0.7];

type Props = {
  finger: Finger;
  positions: Positions;
  phase: Phase;
  won: boolean;
  /** Numéro du joueur, écrit au milieu d'une lumière plus petite. */
  label?: string;
  reduceMotion: boolean;
};

const BOUNCE = 'cubic-bezier(0.3, 1.3, 0.5, 1)';

/**
 * Version navigateur : le faisceau et la lumière ne changent que de position, de taille et
 * d'opacité, que la carte graphique anime sans redessiner.
 */
export const Spotlight = memo(function Spotlight({ finger, positions, phase, won, label, reduceMotion }: Props) {
  const color = fingerColor(finger.color);
  const size = label ? COMPACT : SIZE;
  const anchor = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const lamp = window.innerWidth * LAMPS[finger.color % LAMPS.length];
    return positions.follow(finger.id, (x, y) => {
      if (anchor.current) anchor.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (!beam.current) return;
      const [dx, dy] = [x - lamp, y - LAMP_Y];
      beam.current.style.transform =
        `translate3d(${lamp}px, ${LAMP_Y}px, 0) rotate(${-Math.atan2(dx, dy)}rad) scaleY(${Math.hypot(dx, dy) / BEAM})`;
    });
  }, [positions, finger.id, finger.color]);

  useLayoutEffect(() => {
    if (!reduceMotion) {
      light.current?.animate([{ transform: 'scale(0.6)' }, { transform: 'scale(1)' }], { duration: 140, easing: 'ease-out' });
    }
    // Seulement à l'arrivée du doigt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (phase !== 'counting' || reduceMotion) return;
    const flicker = light.current?.animate([{ opacity: 1 }, { opacity: 0.6 }], {
      duration: 500,
      delay: (finger.color % 3) * 160,
      easing: 'ease-in-out',
      direction: 'alternate',
      iterations: Infinity,
    });
    return () => flicker?.cancel();
  }, [phase, reduceMotion, finger.color]);

  const over = phase === 'result';
  const off = over && !won;
  return (
    <>
      <div
        ref={beam}
        style={{
          ...beamStyle,
          left: -size / 2,
          width: size,
          backgroundImage: `linear-gradient(${color}, transparent 130%)`,
          opacity: off ? 0 : 0.34,
        }}
      />
      <div ref={anchor} style={anchorStyle}>
        <div
          ref={light}
          style={{
            ...lightStyle,
            left: -size / 2,
            top: -size / 2,
            width: size,
            height: size,
            lineHeight: `${size}px`,
            backgroundImage: `radial-gradient(circle, ${colors.bulb} 0 34%, ${color} 70%)`,
            opacity: off ? 0 : 1,
            transform: `scale(${over && won ? (label ? 1.3 : 1.35) : 1})`,
            transition: over ? `transform ${reduceMotion ? 0 : 450}ms ${BOUNCE}, opacity 350ms` : undefined,
          }}
        >
          {label}
        </div>
      </div>
    </>
  );
});

const anchorStyle: CSSProperties = { position: 'absolute', left: 0, top: 0, zIndex: 2, willChange: 'transform' };

const lightStyle: CSSProperties = {
  position: 'absolute',
  color: colors.shade,
  fontFamily: fonts.title,
  fontSize: 52,
  textAlign: 'center',
  borderRadius: '50%',
  willChange: 'transform, opacity',
};

const beamStyle: CSSProperties = {
  position: 'absolute',
  top: 0,
  height: BEAM,
  zIndex: 1,
  transformOrigin: '50% 0',
  clipPath: 'polygon(49% 0, 51% 0, 100% 100%, 0 100%)',
  transition: 'opacity 350ms',
  willChange: 'transform, opacity',
};
