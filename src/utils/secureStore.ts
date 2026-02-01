import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const IS_WEB = Platform.OS === 'web';

/**
 * Core storage abstraction to handle Cross-Platform logic
 */
export async function setItem(key: string, value: string): Promise<void> {
  if (IS_WEB) {
    localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

export async function getItem(key: string): Promise<string | null> {
  if (IS_WEB) {
    return localStorage.getItem(key);
  }
  return await SecureStore.getItemAsync(key);
}

export async function deleteItem(key: string): Promise<void> {
  if (IS_WEB) {
    localStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

/**
 * Domain-specific helpers
 */
export const getRootHash = () => getItem('rootHash');
export const setRootHash = (hash: string) => setItem('rootHash', hash);
export const deleteRootHash = () => deleteItem('rootHash');
