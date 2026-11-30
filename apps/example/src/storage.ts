// Everything Rhea knows about you is kept on this device only (AsyncStorage: the phone's app
// storage; localStorage on the web). Dates are stored as ISO strings and revived on load.
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'rhea.';
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

export async function load<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw, (_k, v) => (typeof v === 'string' && ISO.test(v) ? new Date(v) : v)) as T) : null;
  } catch (e) {
    console.warn(`Could not read ${key}`, e);
    return null;
  }
}

export async function save(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Could not save ${key}`, e);
  }
}

/** Deletes everything Rhea stored on this device. */
export async function eraseAll(): Promise<void> {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
  await AsyncStorage.multiRemove(keys);
}
