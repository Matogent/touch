import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import type { TouchHandlers } from '../game/useRound';

const read = (touches: TouchList) =>
  Array.from(touches, (touch) => ({ id: String(touch.identifier), x: touch.pageX, y: touch.pageY }));

/**
 * Écoute les doigts directement, sans passer par React. `preventDefault` évite que Safari cherche
 * en plus un appui long, un double-tap ou une sélection, ce que React ne permet pas de bloquer.
 */
export function TouchSurface({ handlers, children }: { handlers: TouchHandlers; children: ReactNode }) {
  const surface = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const listeners = {
      touchstart: (event: TouchEvent) => handlers.down(read(event.changedTouches), read(event.touches)),
      touchmove: (event: TouchEvent) => handlers.move(read(event.changedTouches)),
      touchend: (event: TouchEvent) => handlers.up(read(event.changedTouches)),
      touchcancel: (event: TouchEvent) => handlers.up(read(event.changedTouches)),
    };
    const stop = Object.entries(listeners).map(([name, listener]) => {
      const listen = (event: Event) => {
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        listener(event as TouchEvent);
      };
      element.addEventListener(name, listen, { passive: false });
      return () => element.removeEventListener(name, listen);
    });
    // À la souris, un clic suffit pour poser un joueur dans le mode « un toucher, un joueur ».
    const click = ({ pageX, pageY }: MouseEvent) => {
      const mouse = [{ id: 'souris', x: pageX, y: pageY }];
      handlers.down(mouse, mouse);
      handlers.up(mouse);
    };
    element.addEventListener('mousedown', click);
    stop.push(() => element.removeEventListener('mousedown', click));
    return () => stop.forEach((remove) => remove());
  }, [handlers]);

  return (
    <div ref={surface} data-testid="surface" style={style}>
      {children}
    </div>
  );
}

const style: CSSProperties = {
  position: 'absolute',
  inset: 0,
  touchAction: 'none',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none',
};
