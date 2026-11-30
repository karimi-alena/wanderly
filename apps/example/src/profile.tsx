// The user's profile: filled in by onboarding, then grown by what Rhea learns in chat.
import { addDays, type CycleSettings } from '@wanderly/ui';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { load, save } from './storage';

export type ImportantEvent = {
  id: string;
  title: string;
  date: Date;
  kind: 'social' | 'work' | 'self';
  /** Rhea's short plan for the day, written when she saved it. */
  plan?: string;
};
export type Memory = { id: string; label: string };

export type Profile = {
  /** False until onboarding is finished; new and reset users see onboarding first. */
  onboarded: boolean;
  name: string;
  cycle: CycleSettings;
  /** True when she didn't know her last period date, so day counts are rough. */
  estimatedStart?: boolean;
  events: ImportantEvent[];
  memories: Memory[];
  /** Saves something Rhea learned; dated items also become events. Skips duplicates. */
  remember: (label: string, date?: Date | null, plan?: string | null) => void;
  /** Back to a fresh start (after "Delete my data"): onboarding runs again. */
  reset: () => void;
  /** Saves the onboarding answers. */
  complete: (answers: OnboardingAnswers) => void;
  /** Changes the cycle settings from You. A date she picks is no longer an estimate. */
  updateCycle: (cycle: CycleSettings) => void;
};

export type OnboardingAnswers = {
  name: string;
  lastPeriodStart: Date;
  estimatedStart: boolean;
  periodLength: number;
  cycleLength: number;
};

type ProfileData = Omit<Profile, 'remember' | 'reset' | 'complete' | 'updateCycle'>;

function emptyProfile(): ProfileData {
  return {
    onboarded: false,
    name: '',
    cycle: { lastPeriodStart: addDays(new Date(), -13), cycleLength: 28, periodLength: 5 },
    events: [],
    memories: [],
  };
}

// Unique even when Rhea saves several things in the same moment (a timestamp alone is not).
let idSeq = 0;
const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}-${++idSeq}-${Math.random().toString(36).slice(2, 6)}`;

/** Gives every saved event and memory a distinct id (repairs data saved by older versions). */
function withUniqueIds(p: ProfileData): ProfileData {
  const seen = new Set<string>();
  const fix = <T extends { id: string }>(items: T[], prefix: string) =>
    items.map((it) => {
      const id = seen.has(it.id) ? newId(prefix) : it.id;
      seen.add(id);
      return id === it.id ? it : { ...it, id };
    });
  return { ...p, events: fix(p.events, 'e'), memories: fix(p.memories, 'm') };
}

const ProfileContext = createContext<Profile | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProfileData | null>(null);

  // Restore from the phone, or start from the sample profile on first launch.
  useEffect(() => {
    load<ProfileData>('profile').then((saved) => setState(saved?.onboarded ? withUniqueIds(saved) : emptyProfile()));
  }, []);
  useEffect(() => {
    if (state) save('profile', state);
  }, [state]);

  const remember = useCallback((label: string, date?: Date | null, plan?: string | null) => {
    setState((s) => {
      if (!s) return s;
      const key = label.trim().toLowerCase();
      if (date) {
        const sameDay = (e: ImportantEvent) => isoDate(e.date) === isoDate(date);
        // Same event again (same name, or the one already on that day): keep it, take Rhea's newer plan.
        const existing = s.events.find((e) => e.title.toLowerCase() === key) ?? s.events.find(sameDay);
        if (existing) {
          return plan ? { ...s, events: s.events.map((e) => (e === existing ? { ...e, plan } : e)) } : s;
        }
        const event: ImportantEvent = { id: newId('e'), title: label, date, kind: 'social', ...(plan ? { plan } : {}) };
        return { ...s, events: [...s.events, event] };
      }
      if (s.memories.some((m) => m.label.toLowerCase() === key)) return s;
      return { ...s, memories: [...s.memories, { id: newId('m'), label }] };
    });
  }, []);
  const reset = useCallback(() => setState(emptyProfile()), []);
  const complete = useCallback((a: OnboardingAnswers) => {
    setState((s) => ({
      ...(s ?? emptyProfile()),
      onboarded: true,
      name: a.name.trim(),
      estimatedStart: a.estimatedStart,
      cycle: { lastPeriodStart: a.lastPeriodStart, cycleLength: a.cycleLength, periodLength: a.periodLength },
    }));
  }, []);
  const updateCycle = useCallback((cycle: CycleSettings) => {
    setState((s) => (s ? { ...s, cycle, estimatedStart: false } : s));
  }, []);
  const profile = useMemo<Profile | null>(
    () => (state ? { ...state, remember, reset, complete, updateCycle } : null),
    [state, remember, reset, complete, updateCycle],
  );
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
