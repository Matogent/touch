import type { ReactNode } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type NativeTouchEvent } from 'react-native';

import type { TouchHandlers } from '../game/useRound';

const read = (touches: readonly NativeTouchEvent[]) =>
  touches.map((touch) => ({ id: String(touch.identifier), x: touch.pageX, y: touch.pageY }));

export function TouchSurface({ handlers, children }: { handlers: TouchHandlers; children: ReactNode }) {
  const up = ({ nativeEvent }: GestureResponderEvent) => handlers.up(read(nativeEvent.changedTouches));
  return (
    <View
      style={StyleSheet.absoluteFill}
      onTouchStart={({ nativeEvent }) => handlers.down(read(nativeEvent.changedTouches), read(nativeEvent.touches))}
      onTouchMove={({ nativeEvent }) => handlers.move(read(nativeEvent.changedTouches))}
      onTouchEnd={up}
      onTouchCancel={up}
    >
      {children}
    </View>
  );
}
