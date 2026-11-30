// Day ranges for the phases guide. The words live in i18n.tsx.
import { ovulationDay, type CycleSettings, type Phase } from '@wanderly/ui';

/** First and last cycle day of each phase for this cycle, matching phaseFor. */
export function phaseDays(cycle: CycleSettings): Record<Phase, [number, number]> {
  const ov = ovulationDay(cycle);
  return {
    menstrual: [1, cycle.periodLength],
    follicular: [cycle.periodLength + 1, ov - 2],
    ovulatory: [ov - 1, ov + 1],
    luteal: [ov + 2, cycle.cycleLength],
  };
}
