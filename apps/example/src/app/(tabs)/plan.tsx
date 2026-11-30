import { cycleDay, EventCard, forecast, levelWord, PhaseTag, phaseFor, useTheme, addDays } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatShort, useProfile } from '../../profile';
import { eventPlan, planRequest } from '../../rhea';

/** First version of Plan: the next 14 days with their forecast, and your important events. */
export default function PlanScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { cycle, events } = useProfile();
  const router = useRouter();
  const { spacer, margin } = t.dimension;
  const today = new Date();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ paddingTop: insets.top + spacer.sp12, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
    >
      <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>Plan</Text>
      {events.map((e) => {
        const p = eventPlan(e, cycle);
        return <EventCard key={e.id} meta={p.meta} title={e.title} plan={p.plan} onPress={() => router.push({ pathname: '/rhea', params: { first: planRequest(e) } })} />;
      })}
      <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext }]}>Next two weeks</Text>
      <View style={{ borderRadius: t.radius.lg, backgroundColor: t.color.surface.neutral.base, overflow: 'hidden' }}>
        {days.map((d, i) => {
          const day = cycleDay(d, cycle);
          const f = forecast(day, cycle);
          return (
            <View
              key={i}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacer.sp12,
                paddingHorizontal: spacer.sp16,
                paddingVertical: spacer.sp12,
                borderTopWidth: i ? t.borderWidth.thin : 0,
                borderTopColor: t.color.border.neutral.base,
              }}
            >
              <Text style={[t.typography.body.sm, { flex: 1, color: t.color.text.neutral.body }]}>{i === 0 ? 'Today' : formatShort(d)}</Text>
              <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>Energy {levelWord(f.energy).toLowerCase()}</Text>
              <PhaseTag phase={phaseFor(day, cycle)} label={`Day ${day}`} />
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
