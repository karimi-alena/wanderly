// Sample profile for the demo build. Onboarding will fill this in for real users.
import { addDays, type CycleSettings } from '@wanderly/ui';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { load, save } from './storage';

export type ImportantEvent = { id: string; title: string; date: Date; kind: 'social' | 'work' | 'self' };
export type Memory = { id: string; label: string };

export type Profile = {
  name: string;
  cycle: CycleSettings;
  events: ImportantEvent[];
  memories: Memory[];
  /** Saves something Rhea learned; dated items also become events. Skips duplicates. */
  remember: (label: string, date?: Date | null) => void;
  /** Back to a fresh start (after "Delete my data"). */
  reset: () => void;
};

type ProfileData = Omit<Profile, 'remember' | 'reset'>;

function sampleProfile(): ProfileData {
  const today = new Date();
  return {
    name: 'Mia',
    // Started 17 days ago, so today is day 18 of a 28-day cycle: early luteal.
    cycle: { lastPeriodStart: addDays(today, -17), cycleLength: 28, periodLength: 5 },
    events: [{ id: 'anna-wedding', title: "Anna's wedding", date: addDays(today, 6), kind: 'social' }],
    memories: [
      { id: 'm1', label: 'Anna is your best friend' },
      { id: 'm2', label: 'You prefer messages to phone calls on low days' },
    ],
  };
}

const ProfileContext = createContext<Profile | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProfileData | null>(null);

  // Restore from the phone, or start from the sample profile on first launch.
  useEffect(() => {
    load<ProfileData>('profile').then((saved) => setState(saved ?? sampleProfile()));
  }, []);
  useEffect(() => {
    if (state) save('profile', state);
  }, [state]);

  const remember = useCallback((label: string, date?: Date | null) => {
    setState((s) => {
      if (!s) return s;
      const key = label.trim().toLowerCase();
      if (date) {
        if (s.events.some((e) => e.title.toLowerCase() === key)) return s;
        return { ...s, events: [...s.events, { id: `e${Date.now()}`, title: label, date, kind: 'social' }] };
      }
      if (s.memories.some((m) => m.label.toLowerCase() === key)) return s;
      return { ...s, memories: [...s.memories, { id: `m${Date.now()}`, label }] };
    });
  }, []);
  const reset = useCallback(() => setState(sampleProfile()), []);
  const profile = useMemo<Profile | null>(() => (state ? { ...state, remember, reset } : null), [state, remember, reset]);
  if (!profile) return null; // a split second while the phone's storage is read
  return <ProfileContext.Provider value={profile}>{children}</ProfileContext.Provider>;
}

/** Local calendar date as YYYY-MM-DD (not UTC, which can be a day off). */
export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function parseIsoDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

export function useProfile(): Profile {
  const p = useContext(ProfileContext);
  if (!p) throw new Error('useProfile() must be used inside <ProfileProvider>.');
  return p;
}

export const formatDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' });
export const formatShort = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
