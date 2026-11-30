// Rhea's words for the demo. These canned lines stand in for the AI until the chat backend exists;
// they already use the real cycle context so the screens behave as they will later.
import { cycleDay, daysUntilNextPeriod, forecast, phaseFor, type CycleSettings, type Phase } from '@wanderly/ui';
import { formatShort, type ImportantEvent } from './profile';

export const feelings = [
  { emoji: '🥹', label: 'Teary' },
  { emoji: '😴', label: 'Drained' },
  { emoji: '🫶', label: 'Soft' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '✨', label: 'Glowing' },
  { emoji: '🔥', label: 'Warrior' },
] as const;

export function lineForToday(phase: Phase, day: number, cycle: CycleSettings): string {
  const late = day > cycle.cycleLength - 7;
  if (phase === 'menstrual') return 'Go gently today. Warmth, water and an early night. Nothing needs to be big.';
  if (phase === 'follicular') return 'Your energy is climbing. Good days to start things and say yes to plans.';
  if (phase === 'ovulatory') return 'Peak glow. Book the date, give the talk, ask for the thing.';
  return late
    ? 'Low days are here. Protect your evenings and let yourself be soft.'
    : "Softer days are starting. Keep tonight cosy, and it's fine to skip that extra meeting.";
}

/** What the app sends Rhea when you tap an event card. */
export const planRequest = (event: ImportantEvent) => `Help me plan for ${event.title} on ${formatShort(event.date)}`;

export function eventPlan(event: ImportantEvent, cycle: CycleSettings): { meta: string; plan: string } {
  const day = cycleDay(event.date, cycle);
  const low = forecast(day, cycle).energy < 0.5;
  return {
    meta: `Coming up · ${formatShort(event.date)} · Day ${day}`,
    // Rhea's own plan when she wrote one; otherwise a hint that she can make one.
    plan:
      event.plan ??
      (low ? 'A lower-energy day. Tap to plan it with Rhea.' : 'A good-energy day for it. Tap to plan it with Rhea.'),
  };
}

export type RheaReply = { text: string; voice?: { duration: string }; replies?: string[]; memory?: string };

export function replyTo(message: string, cycle: CycleSettings, events: ImportantEvent[]): RheaReply[] {
  const today = new Date();
  const day = cycleDay(today, cycle);
  const phase = phaseFor(day, cycle);
  const m = message.toLowerCase();
  const wedding = events.find((e) => /wedding/i.test(e.title));

  if (wedding && /wedding/.test(m)) {
    const wDay = cycleDay(wedding.date, cycle);
    return [
      { text: '', memory: `Saved: ${wedding.title} · ${formatShort(wedding.date)}` },
      {
        text: `Got it. You'll be on day ${wDay} then, a low-energy day. Let's keep the day before free and sort your outfit this week while you still feel good.`,
        replies: ['Make me a plan', 'Remind me'],
      },
    ];
  }
  if (/cry|sad|teary|drained|tired|low|soft/.test(m)) {
    const why =
      phase === 'luteal'
        ? `Your energy is starting to dip before your period (in ${daysUntilNextPeriod(today, cycle)} days), so tears are allowed.`
        : 'Some days are just heavier, and that is allowed.';
    return [{ text: `Day ${day}, love. ${why} Want a soft evening plan?`, voice: { duration: '0:09' }, replies: ['Make me a plan', 'Just listen'] }];
  }
  if (/warrior|glowing|strong|confident|great|calm/.test(m)) {
    return [{ text: 'Love that. Use it: pick the one thing you have been putting off and do it today.', replies: ['Plan something', 'Not now'] }];
  }
  if (/plan/.test(m)) {
    return [
      {
        text: 'Tonight: warm dinner by 7, phone on silent at 9, a shower, then a show you already love. Tomorrow we keep the morning light.',
        replies: ['Remind me', 'Thanks, Rhea'],
      },
    ];
  }
  if (/listen/.test(m)) return [{ text: "I'm here. Tell me everything, no fixing unless you want it." }];
  return [{ text: "I hear you. Tell me a bit more? I'm here." }];
}

export type DayGuide = { goodFor: string[]; goEasyOn: string[] };

/**
 * What tends to suit each part of the cycle. General guidance for the Plan banner; Rhea's chat
 * personalises it. The late luteal days (the week before a period) get their own, softer list.
 */
export function dayGuide(day: number, cycle: CycleSettings): DayGuide {
  const phase = phaseFor(day, cycle);
  if (phase === 'menstrual')
    return { goodFor: ['Rest and early nights', 'Admin and planning', 'Gentle walks or yoga'], goEasyOn: ['Big social plans', 'Hard workouts', 'Tough conversations'] };
  if (phase === 'follicular')
    return { goodFor: ['Starting new things', 'Learning and ideas', 'Trying a new workout'], goEasyOn: ['Overbooking your week', 'Skipping rest days'] };
  if (phase === 'ovulatory')
    return { goodFor: ['Presentations, interviews', 'Dates and parties', 'Hard conversations'], goEasyOn: ['Saying yes to everything', 'Skimping on sleep'] };
  return day > cycle.cycleLength - 7
    ? { goodFor: ['Cosy nights in', 'Gentle movement', 'Wrapping things up'], goEasyOn: ['Big decisions', 'Crowded events', 'Hard workouts'] }
    : { goodFor: ['Finishing tasks', 'Deep focus work', 'Organising'], goEasyOn: ['Last-minute plans', 'Packed evenings'] };
}
