// Rhea's words outside the AI chat: today's line, event hints, the Plan guide, and demo replies used
// when the chat backend isn't reachable. All text comes from the i18n dictionary.
import { cycleDay, forecast, phaseFor, type CycleSettings, type Phase } from '@wanderly/ui';
import type { Strings } from './i18n';
import type { ImportantEvent } from './profile';

const isLateLuteal = (day: number, cycle: CycleSettings) => day > cycle.cycleLength - 7;

export function lineForToday(s: Strings, phase: Phase, day: number, cycle: CycleSettings): string {
  if (phase === 'luteal') return isLateLuteal(day, cycle) ? s.todayLine.lutealLate : s.todayLine.lutealEarly;
  return s.todayLine[phase];
}

/** What the app sends Rhea when you tap an event card. */
export const planRequest = (s: Strings, formatShort: (d: Date) => string, event: ImportantEvent) =>
  s.planRequest(event.title, formatShort(event.date));

export function eventPlan(
  s: Strings,
  formatShort: (d: Date) => string,
  event: ImportantEvent,
  cycle: CycleSettings,
): { meta: string; plan: string } {
  const day = cycleDay(event.date, cycle);
  const low = forecast(day, cycle).energy < 0.5;
  return {
    meta: s.eventMeta(formatShort(event.date), day),
    // Rhea's own plan when she wrote one; otherwise a hint that she can make one.
    plan: event.plan ?? (low ? s.eventHintLow : s.eventHintGood),
  };
}

export type RheaReply = { text: string; voice?: { duration: string }; replies?: string[] };

/** Offline stand-in for the AI: a few warm canned answers in the app's language. */
export function replyTo(s: Strings, message: string, cycle: CycleSettings): RheaReply[] {
  const day = cycleDay(new Date(), cycle);
  const m = message.toLowerCase();
  if (/cry|sad|teary|drained|tired|low|soft|плак|груст|устал|тяжел/.test(m))
    return [{ text: s.demoLow(day), voice: { duration: '0:09' }, replies: [s.demoReplies.plan, s.demoReplies.listen] }];
  if (/warrior|glowing|strong|confident|great|calm|сил|отлично|уверен/.test(m)) return [{ text: s.demoStrong }];
  if (/plan|план/.test(m)) return [{ text: s.demoPlan, replies: [s.demoReplies.thanks] }];
  return [{ text: s.demoReply }];
}

export type DayGuide = { goodFor: string[]; goEasyOn: string[] };

/**
 * What tends to suit each part of the cycle. General guidance for Plan and the phases guide; Rhea's
 * chat personalises it. The late luteal days (the week before a period) get their own, softer list.
 */
export function dayGuide(s: Strings, day: number, cycle: CycleSettings): DayGuide {
  const phase = phaseFor(day, cycle);
  if (phase === 'luteal') return isLateLuteal(day, cycle) ? s.guide.lutealLate : s.guide.lutealEarly;
  return s.guide[phase];
}
