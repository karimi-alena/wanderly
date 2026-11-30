import { addDays, Button, CalendarMonth, Stepper, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/layout';
import { useI18n } from '../i18n';
import { useProfile } from '../profile';

/** Edit the cycle: last period start, cycle length and period length. */
export default function CycleScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { cycle, updateCycle } = useProfile();
  const { s } = useI18n();
  const { spacer, margin, container } = t.dimension;
  const today = new Date();
  const [start, setStart] = useState(cycle.lastPeriodStart);
  const [cycleLength, setCycleLength] = useState(cycle.cycleLength);
  const [periodLength, setPeriodLength] = useState(cycle.periodLength);

  const saveAndClose = () => {
    updateCycle({ lastPeriodStart: start, cycleLength, periodLength });
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}>
        <ScreenHeader title={s.editCycleTitle} backLabel={s.back} onBack={() => router.back()} />
        <Text style={[t.typography.body.md, { color: t.color.text.neutral.subtext }]}>{s.editCycleBody}</Text>
        <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext, marginTop: spacer.sp8 }]}>{s.periodTitle}</Text>
        <View style={{ padding: container.paddingGap.cardMd, borderRadius: t.radius.lg, backgroundColor: t.color.surface.neutral.base }}>
          <CalendarMonth selected={start} onSelect={setStart} maxDate={today} minDate={addDays(today, -90)} />
        </View>
        <Stepper label={s.periodLength} description={s.periodLengthHint} value={periodLength} onChange={setPeriodLength} min={2} max={10} />
        <Stepper label={s.cycleLength} description={s.cycleLengthHint} value={cycleLength} onChange={setCycleLength} min={21} max={40} />
      </ScrollView>
      <View style={{ paddingHorizontal: margin.screen, paddingTop: spacer.sp8, paddingBottom: Math.max(insets.bottom, spacer.sp16) }}>
        <Button size="large" fullWidth label={s.save} onPress={saveAndClose} />
      </View>
    </View>
  );
}
