// Sign-in for Rhea. For now the account lives on this phone only: the email and a salted hash of
// the password are kept in the phone's secure storage (Keychain on iPhone; browser storage on the
// web preview). Swap this provider for a hosted one (e.g. Supabase) to sign in across devices.
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { load, save } from './storage';

type Stored = { email: string; salt: string; hash: string; faceId: boolean; signedIn: boolean };

export type Auth = {
  /** The account's email, or null before one is created. */
  email: string | null;
  faceId: boolean;
  /** Whether this session may see the app: signed in and, with Face ID on, unlocked. */
  canEnter: boolean;
  createAccount: (email: string, password: string) => Promise<void>;
  logIn: (email: string, password: string) => Promise<boolean>;
  /** Asks for Face ID; true when it passed. */
  unlockWithFaceId: (prompt: string) => Promise<boolean>;
  logOut: () => void;
  checkPassword: (password: string) => Promise<boolean>;
  changeEmail: (email: string) => void;
  changePassword: (password: string) => Promise<void>;
  /** Turns Face ID on (after a successful scan) or off. Returns false if it isn't available. */
  setFaceId: (on: boolean, prompt: string) => Promise<boolean>;
  faceIdAvailable: boolean;
  /** Forgets the account (with "Delete account" or "Start over"). */
  forget: () => Promise<void>;
};

const KEY = 'rhea.account';
const web = Platform.OS === 'web';
const readStored = async (): Promise<Stored | null> => {
  if (web) return load<Stored>('account');
  const raw = await SecureStore.getItemAsync(KEY);
  return raw ? (JSON.parse(raw) as Stored) : null;
};
const writeStored = async (s: Stored | null) => {
  if (web) return s ? save('account', s) : save('account', null);
  return s ? SecureStore.setItemAsync(KEY, JSON.stringify(s)) : SecureStore.deleteItemAsync(KEY);
};
const hashOf = (salt: string, password: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);

export const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
export const MIN_PASSWORD = 8;

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<Stored | null | undefined>(undefined);
  // Unlocked for this app session only; Face ID asks again on the next launch.
  const [unlocked, setUnlocked] = useState(false);
  const [faceIdAvailable, setFaceIdAvailable] = useState(false);

  useEffect(() => {
    readStored().then((s) => setStored(s ?? null)).catch(() => setStored(null));
    if (!web)
      Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()])
        .then(([hw, enrolled]) => setFaceIdAvailable(hw && enrolled))
        .catch(() => setFaceIdAvailable(false));
  }, []);

  const update = useCallback((s: Stored | null) => {
    setStored(s);
    writeStored(s);
  }, []);

  const scan = useCallback(async (prompt: string) => {
    if (web) return false;
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: prompt, disableDeviceFallback: false });
    return r.success;
  }, []);

  const value = useMemo<Auth | null>(() => {
    if (stored === undefined) return null;
    return {
      email: stored?.email ?? null,
      faceId: !!stored?.faceId,
      // No account yet (users from before accounts): the app stays open as before.
      canEnter: !stored || (stored.signedIn && (!stored.faceId || unlocked)),
      faceIdAvailable,
      createAccount: async (email, password) => {
        const salt = Crypto.randomUUID();
        update({ email: email.trim().toLowerCase(), salt, hash: await hashOf(salt, password), faceId: false, signedIn: true });
        setUnlocked(true);
      },
      logIn: async (email, password) => {
        if (!stored || stored.email !== email.trim().toLowerCase() || (await hashOf(stored.salt, password)) !== stored.hash) return false;
        update({ ...stored, signedIn: true });
        setUnlocked(true);
        return true;
      },
      unlockWithFaceId: async (prompt) => {
        if (!stored?.faceId || !(await scan(prompt))) return false;
        update({ ...stored, signedIn: true });
        setUnlocked(true);
        return true;
      },
      logOut: () => {
        if (stored) update({ ...stored, signedIn: false });
        setUnlocked(false);
      },
      checkPassword: async (password) => !!stored && (await hashOf(stored.salt, password)) === stored.hash,
      changeEmail: (email) => stored && update({ ...stored, email: email.trim().toLowerCase() }),
      changePassword: async (password) => {
        if (!stored) return;
        const salt = Crypto.randomUUID();
        update({ ...stored, salt, hash: await hashOf(salt, password) });
      },
      setFaceId: async (on, prompt) => {
        if (!stored) return false;
        if (on && !(faceIdAvailable && (await scan(prompt)))) return false;
        update({ ...stored, faceId: on });
        return true;
      },
      forget: async () => {
        await writeStored(null);
        setStored(null);
        setUnlocked(false);
      },
    };
  }, [stored, unlocked, faceIdAvailable, update, scan]);

  if (!value) return null; // a split second while secure storage is read
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const a = useContext(AuthContext);
  if (!a) throw new Error('useAuth() must be used inside <AuthProvider>.');
  return a;
}
