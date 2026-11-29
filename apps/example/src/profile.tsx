// Sample profile for the demo build. Onboarding will fill this in for real users.
import { addDays, type CycleSettings } from '@wanderly/ui';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

export type ImportantEvent = { id: string; title: string; date: Date; kind: 'social' | 'work' | 'self' };
export type Memory = { id: string; label: string };

export type Profile = {
  name: string;
  cycle: CycleSettings;
  events: ImportantEvent[];
  memories: Memory[];
};

function sampleProfile(): Profile {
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
  const profile = useMemo(sampleProfile, []);
  return <ProfileContext.Provider value={profile}>{children}</ProfileContext.Provider>;
}

export function useProfile(): Profile {
  const p = useContext(ProfileContext);
  if (!p) throw new Error('useProfile() must be used inside <ProfileProvider>.');
  return p;
}

export const formatDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' });
export const formatShort = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
