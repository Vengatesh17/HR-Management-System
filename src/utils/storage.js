import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryStore = new Map();

export const safeStorage = {
  async getItem(key) {
    try {
      const val = await AsyncStorage.getItem(key);
      if (val !== null) return val;
    } catch (e) {
      console.warn(`AsyncStorage.getItem fallback for key "${key}":`, e.message);
    }
    return memoryStore.get(key) || null;
  },

  async setItem(key, value) {
    memoryStore.set(key, value);
    try {
      await AsyncStorage.setItem(key, value);
    } catch (e) {
      console.warn(`AsyncStorage.setItem fallback for key "${key}":`, e.message);
    }
  },

  async removeItem(key) {
    memoryStore.delete(key);
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.warn(`AsyncStorage.removeItem fallback for key "${key}":`, e.message);
    }
  },

  async multiRemove(keys) {
    keys.forEach(k => memoryStore.delete(k));
    try {
      await AsyncStorage.multiRemove(keys);
    } catch (e) {
      console.warn('AsyncStorage.multiRemove fallback:', e.message);
    }
  }
};

export default safeStorage;
