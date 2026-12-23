import { memo, useLayoutEffect, useRef, type CSSProperties } from 'react';

import type { Positions } from '../game/positions';
import type { Finger, Phase } from '../game/round';
import { colors, fingerColor } from '../theme';

const DISC = 112;
const RING = DISC * 2;

type Props = {
  finger: Finger;
  positions: Positions;
  phase: Phase;
  countdown: number;
  seconds: number;
  won: boolean;
  reduceMotion: boolean;
};

const BOUNCE = 'cubic-bezier(0.3, 1.5, 0.5, 1)';

/**
 * Version navigateur : mêmes gestes que la version native, mais animés par la carte graphique.
 * Animated, sur le web, recalcule chaque image en JavaScript.
 */
export const FingerDisc = memo(function FingerDisc(props: Props) {
  const { finger, positions, phase, countdown, seconds, won, reduceMotion } = props;
  const color = fingerColor(finger.color);
  const anchor = useRef<HTMLDivElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useLayoutEffect(
    () =>
      positions.follow(finger.id, (x, y) => {
        if (anchor.current) anchor.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }),
    [positions, finger.id],
  );

  useLayoutEffect(() => {
    if (!reduceMotion) {
      disc.current?.animate([{ transform: 'scale(0.6)' }, { transform: 'scale(1)' }], { duration: 140, easing: 'ease-out' });
    }
    // Seulement à l'arrivée du doigt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (phase !== 'counting') return;
    const closing = ring.current?.animate([{ transform: 'scale(1)' }, { transform: `scale(${DISC / RING})` }], {
      duration: seconds * 1000,
      fill: 'forwards',
    });
    return () => closing?.cancel();
  }, [phase, countdown, seconds]);

  const over = phase === 'result';
  return (
    <div ref={anchor} style={anchorStyle}>
      {phase === 'counting' && <div ref={ring} style={{ ...circle(RING), border: `5px solid ${color}` }} />}
      <div
        ref={disc}
        style={{
          ...circle(DISC),
          backgroundColor: color,
          border: `7px solid ${over && won ? colors.paper : color}`,
          opacity: over && !won ? 0 : 1,
          transform: `scale(${!over ? 1 : won ? 1.45 : 0.6})`,
          transition: over ? `transform ${reduceMotion ? 0 : 380}ms ${BOUNCE}, opacity 250ms` : undefined,
        }}
      />
    </div>
  );
});

const anchorStyle: CSSProperties = { position: 'absolute', left: 0, top: 0, willChange: 'transform' };

const circle = (size: number): CSSProperties => ({
  position: 'absolute',
  boxSizing: 'border-box',
  left: -size / 2,
  top: -size / 2,
  width: size,
  height: size,
  borderRadius: '50%',
  willChange: 'transform',
});
