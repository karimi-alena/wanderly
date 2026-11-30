import {
  Aura,
  Chip,
  cycleDay,
  daysUntilNextPeriod,
  EventCard,
  forecast,
  IconButton,
  LevelMeter,
  PhaseTag,
  phaseFor,
  RheaNote,
  useTheme,
} from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChat } from '../../chat';
import { formatDay, useProfile } from '../../profile';
import { eventPlan, feelings, lineForToday, planRequest } from '../../rhea';

export default function TodayScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { name, cycle, events } = useProfile();
  const chat = useChat();
  const { spacer, margin, container } = t.dimension;

  const today = new Date();
  const day = cycleDay(today, cycle);
  const phase = phaseFor(day, cycle);
  const levels = forecast(day, cycle);
  const next = [...events].filter((e) => e.date >= today).sort((a, b) => +a.date - +b.date)[0];
  const nextPlan = next ? eventPlan(next, cycle) : null;

  const feel = (label: string) => {
    chat.send(`I feel ${label.toLowerCase()} today`);
    router.push('/rhea');
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <Aura phase={phase} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + spacer.sp12, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: spacer.sp2 }}>
            <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>{formatDay(today)}</Text>
            <Text style={[t.typography.heading.sm, { color: t.color.text.neutral.body }]}>Hi, {name}</Text>
          </View>
          <IconButton glass icon="notifications" label="Reminders" />
        </View>

        <View style={{ marginTop: spacer.sp24, gap: spacer.sp8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <Text role="heading" style={[t.typography.display.lg, { color: t.color.text.neutral.body }]}>Day {day}</Text>
            <View style={{ marginBottom: spacer.sp8 }}>
              <PhaseTag phase={phase} />
            </View>
          </View>
          <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>
            Next period in {daysUntilNextPeriod(today, cycle)} days · an estimate
          </Text>
        </View>

        <RheaNote text={lineForToday(phase, day, cycle)} onPress={() => router.push('/rhea')} />

        <View style={{ gap: spacer.sp8 }}>
          <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext }]}>How do you feel?</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacer.sp8 }}>
            {feelings.map((f) => (
              <Chip key={f.label} leading={f.emoji} label={f.label} onPress={() => feel(f.label)} />
            ))}
          </ScrollView>
        </View>

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            rowGap: spacer.sp12,
            columnGap: spacer.sp16,
            padding: container.paddingGap.cardMd,
            borderRadius: t.radius.lg,
            backgroundColor: t.color.surface.neutral.base,
          }}
        >
          {(
            [
              ['Energy', levels.energy],
              ['Confidence', levels.confidence],
              ['Social', levels.social],
              ['Focus', levels.focus],
            ] as const
          ).map(([label, value]) => (
            <View key={label} style={{ flexBasis: '45%', flexGrow: 1 }}>
              <LevelMeter label={label} value={value} />
            </View>
          ))}
        </View>

        {next && nextPlan && <EventCard meta={nextPlan.meta} title={next.title} plan={nextPlan.plan} onPress={() => router.push({ pathname: '/rhea', params: { first: planRequest(next) } })} />}
      </ScrollView>
    </View>
  );
}
