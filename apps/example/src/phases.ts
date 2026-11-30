// Plain-language notes for the phases guide. Friendly, short and not medical advice.
import { ovulationDay, type CycleSettings, type Phase } from '@wanderly/ui';

export const phaseNotes: Record<Phase, { happening: string; feel: string }> = {
  menstrual: {
    happening: 'Your period. Hormones are at their lowest, so your body is busy and asks for rest.',
    feel: 'Energy often dips. A good time to slow down, reflect and plan rather than push.',
  },
  follicular: {
    happening: 'After your period, oestrogen starts to rise and your body gets ready for ovulation.',
    feel: 'Energy, mood and curiosity usually climb day by day. Great for fresh starts.',
  },
  ovulatory: {
    happening: 'Oestrogen peaks and an egg is released. These are your peak days.',
    feel: 'Many feel their most confident, social and magnetic. Book the big moments here.',
  },
  luteal: {
    happening: 'Progesterone takes over to prepare for your next period.',
    feel: 'Steady focus at first. In the last week energy drops and PMS can show up, so keep it soft.',
  },
};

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
