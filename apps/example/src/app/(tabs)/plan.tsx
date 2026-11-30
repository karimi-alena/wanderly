import { BottomSheet, Button, CalendarMonth, cycleDay, EventCard, forecast, Icon, Input, phaseFor, phases, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { phaseBand, phaseBandColor } from '../../calendar';
import { useI18n } from '../../i18n';
import { isoDate, useProfile } from '../../profile';
import { dayGuide, eventPlan, planRequest } from '../../rhea';

/** Plan: a month calendar in phase bands with your events, the chosen day's guide, and what's coming up. */
export default function PlanScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { cycle, events, remember } = useProfile();
  const { s, formatDay, formatShort, level } = useI18n();
  const router = useRouter();
  const { spacer, margin, container } = t.dimension;
  const today = new Date();
  const [selected, setSelected] = useState(today);
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const closeSheet = () => {
    setAdding(false);
    setNewTitle('');
  };
  const saveEvent = () => {
    if (!newTitle.trim()) return;
    remember(newTitle.trim(), selected);
    closeSheet();
  };

  const day = cycleDay(selected, cycle);
  const phase = phaseFor(day, cycle);
  const levels = forecast(day, cycle);
  const guide = dayGuide(s, day, cycle);
  const phaseName = s.phaseTitle(s.phase[phase]);
  const isToday = isoDate(selected) === isoDate(today);
  const onDay = events.filter((e) => isoDate(e.date) === isoDate(selected));
  const upcoming = [...events]
    // The chosen day's events are already shown above.
    .filter((e) => isoDate(e.date) >= isoDate(today) && isoDate(e.date) !== isoDate(selected))
    .sort((a, b) => +a.date - +b.date);
  const hasEvent = (d: Date) => events.some((e) => isoDate(e.date) === isoDate(d));
  const askRhea = (first: string) => router.push({ pathname: '/rhea', params: { first } });
  const openPhases = (p?: string) => router.push({ pathname: '/phases', params: p ? { phase: p } : {} });
  const card = (e: (typeof events)[number]) => {
    const p = eventPlan(s, formatShort, e, cycle);
    return <EventCard key={e.id} meta={p.meta} title={e.title} plan={p.plan} onPress={() => askRhea(planRequest(s, formatShort, e))} />;
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + spacer.sp12, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
      >
        <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>{s.plan}</Text>

        <View style={{ padding: container.paddingGap.cardMd, borderRadius: t.radius.lg, backgroundColor: t.color.surface.neutral.base }}>
          <CalendarMonth selected={selected} onSelect={setSelected} band={phaseBand(t, cycle)} marked={hasEvent} />
          <Pressable
            role="button"
            aria-label={s.aboutYourPhases}
            onPress={() => openPhases()}
            style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacer.sp8, marginTop: spacer.sp12 }}
          >
            {phases.map((p) => (
              <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp4 }}>
                <View style={{ width: spacer.sp12, height: spacer.sp8, borderRadius: t.radius.full, backgroundColor: phaseBandColor(t, p) }} />
                <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>{s.phase[p]}</Text>
              </View>
            ))}
          </Pressable>
        </View>

        {/* The chosen day: date, cycle day and phase (the full phase banner lives on Today). */}
        <View style={{ gap: spacer.sp12 }}>
          <Pressable
            role="button"
            aria-label={`${formatDay(selected)}, ${s.dayN(day)}, ${phaseName}. ${s.aboutThisPhase}`}
            onPress={() => openPhases(phase)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp8, marginTop: spacer.sp4 }}
          >
            <View style={{ width: spacer.sp8, height: spacer.sp8, borderRadius: t.radius.full, backgroundColor: t.color.phase[phase].solid }} />
            <View style={{ flex: 1 }}>
              <Text role="heading" style={[t.typography.heading.sm, { color: t.color.text.neutral.body }]}>
                {isToday ? s.today : formatDay(selected)}
              </Text>
              <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>
                {s.dayN(day)} · {phaseName} · {s.levelLine(s.energy, level(levels.energy))}
              </Text>
            </View>
            <Icon name="info" size={t.dimension.widthHeight.wh20} color={t.color.text.neutral.muted} />
          </Pressable>
          <View style={{ flexDirection: 'row', gap: spacer.sp8 }}>
            {(
              [
                [s.goodFor, guide.goodFor],
                [s.goEasyOn, guide.goEasyOn],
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
          {onDay.map(card)}
          <Button fullWidth icon="plus" label={s.addEvent} onPress={() => setAdding(true)} />
        </View>

        {upcoming.length > 0 && (
          <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext, marginTop: spacer.sp8 }]}>{s.comingUp}</Text>
        )}
        {upcoming.map(card)}
      </ScrollView>

      {/* New event for the chosen day, in a bottom sheet over the calendar. */}
      <BottomSheet open={adding} onClose={closeSheet} title={s.newEvent} closeLabel={s.close}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp8 }}>
          <View style={{ width: spacer.sp8, height: spacer.sp8, borderRadius: t.radius.full, backgroundColor: t.color.phase[phase].solid }} />
          <Text style={[t.typography.body.md, { color: t.color.text.neutral.subtext }]}>
            {s.eventOn(formatDay(selected), day)} · {s.phase[phase]}
          </Text>
        </View>
        <Input
          label={s.whatsHappening}
          value={newTitle}
          onChangeText={setNewTitle}
          placeholder={s.eventPlaceholder}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={saveEvent}
        />
        <Button size="large" fullWidth label={s.saveEvent} disabled={!newTitle.trim()} onPress={saveEvent} />
      </BottomSheet>
    </View>
  );
}
