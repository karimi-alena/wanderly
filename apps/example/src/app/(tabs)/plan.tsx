import { Button, CalendarMonth, Icon, cycleDay, EventCard, forecast, Input, levelWord, phaseFor, phaseNames, useTheme } from '@wanderly/ui';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { phaseBand, phaseBandColor } from '../../calendar';
import { formatDay, isoDate, useProfile } from '../../profile';
import { dayGuide, eventPlan, planRequest } from '../../rhea';

/** Plan: a month calendar with phase dots and your events, the chosen day's forecast, and what's coming up. */
export default function PlanScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { cycle, events, remember } = useProfile();
  const router = useRouter();
  const { spacer, margin, container } = t.dimension;
  const today = new Date();
  const [selected, setSelected] = useState(today);
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const closeForm = () => {
    setAdding(false);
    setNewTitle('');
  };
  const saveEvent = () => {
    if (!newTitle.trim()) return;
    remember(newTitle.trim(), selected);
    closeForm();
  };

  const day = cycleDay(selected, cycle);
  const phase = phaseFor(day, cycle);
  const levels = forecast(day, cycle);
  const guide = dayGuide(day, cycle);
  const onDay = events.filter((e) => isoDate(e.date) === isoDate(selected));
  const upcoming = [...events]
    // The chosen day's events are already shown above.
    .filter((e) => isoDate(e.date) >= isoDate(today) && isoDate(e.date) !== isoDate(selected))
    .sort((a, b) => +a.date - +b.date);
  const hasEvent = (d: Date) => events.some((e) => isoDate(e.date) === isoDate(d));
  const askRhea = (first: string) => router.push({ pathname: '/rhea', params: { first } });
  const openPhases = (p?: string) => router.push({ pathname: '/phases', params: p ? { phase: p } : {} });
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
          band={phaseBand(t, cycle)}
          marked={hasEvent}
        />
        <Pressable
          role="button"
          aria-label="About your phases"
          onPress={() => openPhases()}
          style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacer.sp8, marginTop: spacer.sp12 }}
        >
          {(['menstrual', 'follicular', 'ovulatory', 'luteal'] as const).map((p) => (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp4 }}>
              <View style={{ width: spacer.sp12, height: spacer.sp8, borderRadius: t.radius.full, backgroundColor: phaseBandColor(t, p) }} />
              <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>{p[0].toUpperCase() + p.slice(1)}</Text>
            </View>
          ))}
        </Pressable>
      </View>

      {/* The chosen day */}
      <View style={{ gap: spacer.sp12 }}>
        {/* Phase banner: the day's phase in its colour, fading into the card colour. Opens the phases guide. */}
        <Pressable role="button" aria-label={`About the ${phaseNames[phase]} phase`} onPress={() => openPhases(phase)}>
        <LinearGradient
          colors={[t.color.phase[phase].tint, t.color.surface.neutral.base]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={{ padding: container.paddingGap.cardLg, borderRadius: t.radius.lg, gap: spacer.sp4 }}
        >
          <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>
            {isoDate(selected) === isoDate(today) ? 'Today' : formatDay(selected)} · Day {day} of {cycle.cycleLength}
          </Text>
          <Text role="heading" style={[t.typography.heading.lg, { color: t.color.text.neutral.body }]}>
            {phaseNames[phase]} phase
          </Text>
          <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>
            Energy {levelWord(levels.energy).toLowerCase()} · Confidence {levelWord(levels.confidence).toLowerCase()}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp4, marginTop: spacer.sp8 }}>
            <Text style={[t.typography.label.md, { color: t.color.phase[phase].soft }]}>About this phase</Text>
            <Icon name="chevron-right" size={t.dimension.widthHeight.wh16} color={t.color.phase[phase].soft} />
          </View>
        </LinearGradient>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: spacer.sp8 }}>
          {(
            [
              ['Good for', guide.goodFor],
              ['Go easy on', guide.goEasyOn],
            ] as const
          ).map(([label, items]) => (
            <View key={label} style={{ flex: 1, gap: spacer.sp6, padding: container.paddingGap.cardMd, borderRadius: t.radius.lg, backgroundColor: t.color.surface.neutral.base }}>
              <Text style={[t.typography.caption, { color: t.color.text.neutral.muted }]}>{label}</Text>
              {items.map((item) => (
                <Text key={item} style={[t.typography.body.sm, { color: t.color.text.neutral.body }]}>
                  {item}
                </Text>
              ))}
            </View>
          ))}
        </View>
        {onDay.map((e) => {
          const p = eventPlan(e, cycle);
          return <EventCard key={e.id} meta={p.meta} title={e.title} plan={p.plan} onPress={() => askRhea(planRequest(e))} />;
        })}
        {adding ? (
          <View style={{ gap: spacer.sp12 }}>
            <Input
              label={`New event on ${formatDay(selected)}`}
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="Dinner with Anna"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={saveEvent}
            />
            <View style={{ flexDirection: 'row', gap: spacer.sp8 }}>
              <View style={{ flex: 1 }}>
                <Button variant="ghost" fullWidth label="Cancel" onPress={closeForm} />
              </View>
              <View style={{ flex: 1 }}>
                <Button fullWidth label="Save event" disabled={!newTitle.trim()} onPress={saveEvent} />
              </View>
            </View>
          </View>
        ) : (
          <Button fullWidth icon="plus" label="Add a new event" onPress={() => setAdding(true)} />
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
