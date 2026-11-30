import {
  Aura,
  cycleDay,
  daysUntilNextPeriod,
  EventCard,
  forecast,
  IconButton,
  levelWord,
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
import { eventPlan, lineForToday, planRequest } from '../../rhea';

export default function TodayScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { name, cycle, events } = useProfile();
  const chat = useChat();
  const { spacer, margin } = t.dimension;

  const today = new Date();
  const day = cycleDay(today, cycle);
  const phase = phaseFor(day, cycle);
  const levels = forecast(day, cycle);
  const next = [...events].filter((e) => e.date >= today).sort((a, b) => +a.date - +b.date)[0];
  const nextPlan = next ? eventPlan(next, cycle) : null;

  // Answering Rhea's question sends it to the chat, where she replies.
  const answer = (message: string) => {
    chat.send(message);
    router.push('/rhea');
  };
  const replies = [
    { label: 'Teary', onPress: () => answer('I feel teary today') },
    { label: 'Okay', onPress: () => answer("I'm okay today") },
    { label: 'Strong', onPress: () => answer('I feel strong today') },
    { label: 'Other…', onPress: () => router.push('/rhea') },
  ];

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

        <RheaNote text={lineForToday(phase, day, cycle)} question="How are you feeling?" replies={replies} onPress={() => router.push('/rhea')} />

        <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>
          Energy {levelWord(levels.energy).toLowerCase()} · Confidence {levelWord(levels.confidence).toLowerCase()} · Focus{' '}
          {levelWord(levels.focus).toLowerCase()}
        </Text>

        {next && nextPlan && <EventCard meta={nextPlan.meta} title={next.title} plan={nextPlan.plan} onPress={() => router.push({ pathname: '/rhea', params: { first: planRequest(next) } })} />}
      </ScrollView>
    </View>
  );
}
