import * as Haptics from 'expo-haptics';

const ignore = () => {};

export const haptics = {
  touch: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore),
  tick: () => Haptics.selectionAsync().catch(ignore),
  win: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore),
};
