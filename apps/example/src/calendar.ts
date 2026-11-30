// Phase bands for the month calendars: each day sits on its phase colour, so the cycle reads as
// spans. Period and peak (ovulatory) days are the strongest, the rising and luteal stretches
// lighter, so the days that matter most for planning stand out. Period days also get coral numbers.
import { cycleDay, phaseFor, type CalendarBand, type CycleSettings, type Phase, type Theme } from '@wanderly/ui';

// Opacity of the phase colour per phase, as a hex alpha suffix.
const STRENGTH: Record<Phase, string> = { menstrual: '59', follicular: '2E', ovulatory: '66', luteal: '24' };

export const phaseBandColor = (t: Theme, phase: Phase) => `${t.color.phase[phase].solid}${STRENGTH[phase]}`;

export function phaseBand(t: Theme, cycle: CycleSettings) {
  return (date: Date): CalendarBand => {
    const phase = phaseFor(cycleDay(date, cycle), cycle);
    return {
      color: phaseBandColor(t, phase),
      textColor: phase === 'menstrual' ? t.color.phase.menstrual.soft : undefined,
    };
  };
}
