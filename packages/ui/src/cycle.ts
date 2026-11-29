// Cycle maths: which day and phase a date falls on, and the forecast for it.
// Everything is an estimate from the user's own settings; nothing here is medical advice.

export type Phase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';
export const phases: Phase[] = ['menstrual', 'follicular', 'ovulatory', 'luteal'];

export type CycleSettings = {
  /** First day of the most recent period. */
  lastPeriodStart: Date;
  /** Usual cycle length in days (21–35 is typical). */
  cycleLength: number;
  /** Usual period length in days. */
  periodLength: number;
};

const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY);
}

export function addDays(date: Date, days: number): Date {
  return new Date(startOfDay(date) + days * DAY);
}

/** Predicted day of the cycle for any date, 1-based; later cycles repeat the usual length. */
export function cycleDay(date: Date, s: CycleSettings): number {
  const n = daysBetween(s.lastPeriodStart, date);
  return (((n % s.cycleLength) + s.cycleLength) % s.cycleLength) + 1;
}

/** Days the period is overdue (0 when not late). Today must be on or after the last period start. */
export function daysLate(today: Date, s: CycleSettings): number {
  return Math.max(0, daysBetween(s.lastPeriodStart, today) + 1 - s.cycleLength);
}

/** Ovulation is counted back from the next period: the luteal phase is the stable part (~14 days). */
export function ovulationDay(s: CycleSettings): number {
  return Math.max(s.periodLength + 1, s.cycleLength - 14);
}

export function phaseFor(day: number, s: CycleSettings): Phase {
  const ov = ovulationDay(s);
  if (day <= s.periodLength) return 'menstrual';
  if (day >= ov - 1 && day <= ov + 1) return 'ovulatory';
  if (day < ov) return 'follicular';
  return 'luteal';
}

export function daysUntilNextPeriod(date: Date, s: CycleSettings): number {
  return Math.max(0, s.cycleLength - cycleDay(date, s) + 1);
}

export type Levels = { energy: number; confidence: number; social: number; focus: number };

/**
 * Typical shape of each phase, 0–1. A starting point that check-ins will personalise later.
 * The late luteal days (the week before a period) are the lowest.
 */
export function forecast(day: number, s: CycleSettings): Levels {
  const phase = phaseFor(day, s);
  if (phase === 'menstrual') return { energy: 0.3, confidence: 0.4, social: 0.3, focus: 0.5 };
  if (phase === 'follicular') return { energy: 0.7, confidence: 0.75, social: 0.7, focus: 0.8 };
  if (phase === 'ovulatory') return { energy: 0.9, confidence: 0.95, social: 0.95, focus: 0.6 };
  const late = day > s.cycleLength - 7;
  return late
    ? { energy: 0.35, confidence: 0.45, social: 0.3, focus: 0.5 }
    : { energy: 0.55, confidence: 0.65, social: 0.4, focus: 0.8 };
}

export function levelWord(value: number): string {
  if (value < 0.4) return 'Low';
  if (value < 0.6) return 'Medium';
  if (value < 0.8) return 'Good';
  return 'High';
}

export const phaseNames: Record<Phase, string> = {
  menstrual: 'Menstrual',
  follicular: 'Follicular',
  ovulatory: 'Ovulatory',
  luteal: 'Luteal',
};
