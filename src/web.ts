import { Platform } from 'react-native';

export function setUpWeb() {}

export const isIPhone = Platform.OS === 'ios' && !Platform.isPad;
