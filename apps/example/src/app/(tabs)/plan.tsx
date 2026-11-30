import { Button, CalendarMonth, cycleDay, EventCard, forecast, LevelMeter, PhaseTag, phaseFor, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDay, isoDate, useProfile } from '../../profile';
import { eventPlan, planRequest } from '../../rhea';

/** Plan: a month calendar with phase dots and your events, the chosen day's forecast, and what's coming up. */
export default function PlanScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { cycle, events } = useProfile();
  const router = useRouter();
  const { spacer, margin, container } = t.dimension;
  const today = new Date();
  const [selected, setSelected] = useState(today);

  const day = cycleDay(selected, cycle);
  const phase = phaseFor(day, cycle);
  const levels = forecast(day, cycle);
  const onDay = events.filter((e) => isoDate(e.date) === isoDate(selected));
  const upcoming = [...events]
    // The chosen day's events are already shown above.
    .filter((e) => isoDate(e.date) >= isoDate(today) && isoDate(e.date) !== isoDate(selected))
    .sort((a, b) => +a.date - +b.date);
  const hasEvent = (d: Date) => events.some((e) => isoDate(e.date) === isoDate(d));
  const askRhea = (first: string) => router.push({ pathname: '/rhea', params: { first } });
  const section = (label: string) => (
    <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext, marginTop: spacer.sp8 }]}>{label}</Text>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ paddingTop: insets.top + spacer.sp12, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
    >
      <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>Plan</Text>

      <View style={{ padding: container.paddingGap.cardMd, borderRadius: t.radius.lg, backgroundColor: t.color.surface.neutral.base }}>
        <CalendarMonth
          selected={selected}
          onSelect={setSelected}
          dot={(d) => t.color.phase[phaseFor(cycleDay(d, cycle), cycle)].solid}
          marked={hasEvent}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacer.sp12, marginTop: spacer.sp8 }}>
          {(['menstrual', 'follicular', 'ovulatory', 'luteal'] as const).map((p) => (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp4 }}>
              <View style={{ width: spacer.sp6, height: spacer.sp6, borderRadius: t.radius.full, backgroundColor: t.color.phase[p].solid }} />
              <Text style={[t.typography.caption, { color: t.color.text.neutral.muted }]}>{p[0].toUpperCase() + p.slice(1)}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* The chosen day */}
      <View style={{ gap: spacer.sp12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacer.sp8 }}>
          <Text style={[t.typography.heading.sm, { flex: 1, color: t.color.text.neutral.body }]}>
            {isoDate(selected) === isoDate(today) ? 'Today' : formatDay(selected)}
          </Text>
          <PhaseTag phase={phase} label={`Day ${day} · ${phase[0].toUpperCase() + phase.slice(1)}`} />
        </View>
        <View style={{ flexDirection: 'row', gap: spacer.sp16 }}>
          <View style={{ flex: 1 }}>
            <LevelMeter label="Energy" value={levels.energy} />
          </View>
          <View style={{ flex: 1 }}>
            <LevelMeter label="Confidence" value={levels.confidence} />
          </View>
        </View>
        {onDay.map((e) => {
          const p = eventPlan(e, cycle);
          return <EventCard key={e.id} meta={p.meta} title={e.title} plan={p.plan} onPress={() => askRhea(planRequest(e))} />;
        })}
        {onDay.length === 0 && (
          <Button
            variant="secondary"
            fullWidth
            icon="plus"
            label="Plan something for this day"
            onPress={() => askRhea(`I'd like to plan something on ${formatDay(selected)}`)}
          />
        )}
      </View>

      {upcoming.length > 0 && section('Coming up')}
      {upcoming.map((e) => {
        const p = eventPlan(e, cycle);
        return <EventCard key={e.id} meta={p.meta} title={e.title} plan={p.plan} onPress={() => askRhea(planRequest(e))} />;
      })}
    </ScrollView>
  );
}
