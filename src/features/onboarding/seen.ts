import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const KEY = 'rentit.onboarding.seen';

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(KEY) === '1';
    return (await SecureStore.getItemAsync(KEY)) === '1';
  } catch {
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, '1');
    else await SecureStore.setItemAsync(KEY, '1');
  } catch {
    // Not being able to remember this only means the intro shows again.
  }
}
