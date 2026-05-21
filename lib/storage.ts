import localforage from 'localforage';

localforage.config({
  name: 'AILabolatorium',
  storeName: 'ai_data_store'
});

const debounceDelays: Record<string, NodeJS.Timeout> = {};

export const storage = {
  async setItem(key: string, value: any, delay: number = 1000): Promise<void> {
    // 1. Immediate save to localStorage (Fallback and cross-tab quick sync)
    try {
      if (typeof value === 'string') {
        localStorage.setItem(key, value);
        sessionStorage.setItem(key, value);
      } else {
        const jsonVal = JSON.stringify(value);
        localStorage.setItem(key, jsonVal);
        sessionStorage.setItem(key, jsonVal);
      }
    } catch (e) {
      console.warn("localStorage/sessionStorage save failed:", e);
    }

    // 2. Debounced save to IndexedDB (localforage) for heavy data
    if (debounceDelays[key]) {
      clearTimeout(debounceDelays[key]);
    }
    
    return new Promise((resolve) => {
      debounceDelays[key] = setTimeout(async () => {
        try {
          // IndexedDB can store complex objects directly, but we'll store exactly what's needed.
          // We stringify if it's not a primitive, just to be safe with Date objects vs JSON
          const dataToStore = typeof value === 'object' && value !== null ? JSON.parse(JSON.stringify(value)) : value;
          await localforage.setItem(key, dataToStore);
        } catch (error) {
          console.error("localforage save failed:", error);
        }
        resolve();
      }, delay);
    });
  },

  async getItem<T>(key: string): Promise<T | null> {
    // 1. Try from IndexedDB first (usually the most robust and unlimited)
    try {
      const dbVal = await localforage.getItem<T>(key);
      if (dbVal !== null) {
        // sync back to local/session storage just in case
        try {
           const strVal = typeof dbVal === 'string' ? dbVal : JSON.stringify(dbVal);
           localStorage.setItem(key, strVal);
           sessionStorage.setItem(key, strVal);
        } catch (e) {}
        return dbVal;
      }
    } catch (e) {
      console.warn("IndexedDB load failed, falling back to localStorage", e);
    }

    // 2. Fallback to localStorage
    try {
      const dbValStr = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (dbValStr) {
        try {
          return JSON.parse(dbValStr) as T;
        } catch (err) {
          return dbValStr as any as T;
        }
      }
    } catch (e) {
      console.warn("localStorage load failed", e);
    }
    return null;
  },

  async removeItem(key: string): Promise<void> {
     try {
       localStorage.removeItem(key);
       sessionStorage.removeItem(key);
       await localforage.removeItem(key);
     } catch (e) {
       console.error("Removal failed", e);
     }
  }
};
