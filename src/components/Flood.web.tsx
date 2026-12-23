import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

import type { Finger } from '../game/round';
import { fingerColor } from '../theme';

const SIZE = 200;

/** Version navigateur de l'inondation de couleur, animée par la carte graphique. */
export function Flood({ finger, reduceMotion }: { finger: Finger; reduceMotion: boolean }) {
  const flood = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(false);
  const { x, y } = finger;
  // De quoi atteindre le coin le plus éloigné, même si l'écran tourne ensuite.
  const side = Math.max(window.innerWidth, window.innerHeight);
  const full = (Math.hypot(side, side) * 2.1) / SIZE;

  useLayoutEffect(() => {
    const spreading = flood.current?.animate(
      reduceMotion ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'scale(0.5)' }, { transform: `scale(${full})` }],
      { duration: reduceMotion ? 200 : 650, easing: 'cubic-bezier(0.2, 0.6, 0.35, 1)', fill: 'forwards' },
    );
    if (spreading) spreading.onfinish = () => setCovered(true);
    return () => spreading?.cancel();
  }, [full, reduceMotion]);

  const backgroundColor = fingerColor(finger.color);
  // Une fois l'écran rempli, un simple fond coûte moins cher qu'un disque géant.
  if (covered) return <div style={{ ...fill, backgroundColor }} />;

  return (
    <div
      ref={flood}
      style={{
        position: 'absolute',
        left: x - SIZE / 2,
        top: y - SIZE / 2,
        width: SIZE,
        height: SIZE,
        borderRadius: '50%',
        backgroundColor,
        transform: `scale(${reduceMotion ? full : 0.5})`,
        willChange: 'transform',
      }}
    />
  );
}

const fill: CSSProperties = { position: 'absolute', inset: 0 };
