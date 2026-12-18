import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// Publishable values: safe to ship in the app. Env vars override them when set.
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://wsmoqnritdtyvxjuuwpn.supabase.co';
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_t4ez4kzoGSMo1_5RO0zkSQ_-FuGnZ9c';

const ExpoSecureStorage = {
  getItem: async (key: string) => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string) => {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      // Secure storage is unavailable (for example in Quick view): the session lasts until the app closes.
    }
  },
  removeItem: async (key: string) => {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Nothing stored.
    }
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
