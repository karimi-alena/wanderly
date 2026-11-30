import {
  AuroraSky,
  cycleDay,
  daysUntilNextPeriod,
  forecast,
  Icon,
  IconButton,
  levelWord,
  ovulationDay,
  phaseFor,
  phaseNames,
  RheaNote,
  useTheme,
} from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChat } from '../../chat';
import { formatDay, useProfile } from '../../profile';
import { lineForToday } from '../../rhea';

export default function TodayScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { name, cycle } = useProfile();
  const chat = useChat();
  const { spacer, margin } = t.dimension;

  const today = new Date();
  const day = cycleDay(today, cycle);
  const phase = phaseFor(day, cycle);
  const levels = forecast(day, cycle);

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

  // What's next: the peak days while they're ahead, then the next period.
  const ov = ovulationDay(cycle);
  const ahead =
    day < ov - 1
      ? `peak in ${ov - 1 - day} ${ov - 1 - day === 1 ? 'day' : 'days'}`
      : day <= ov + 1
        ? 'peak days now'
        : `next period in ${daysUntilNextPeriod(today, cycle)} days`;

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      {/* The whole screen is the phase: an aurora in its colours, calmer on low-energy days. */}
      <AuroraSky phase={phase} energy={levels.energy} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + spacer.sp12, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: spacer.sp2 }}>
            <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>{formatDay(today)}</Text>
            <Text style={[t.typography.heading.sm, { color: t.color.text.neutral.body }]}>Hi, {name}</Text>
          </View>
          <IconButton glass icon="notifications" label="Reminders" />
        </View>

        {/* Big day and phase on the sky. Opens the phases guide. */}
        <Pressable
          role="button"
          aria-label={`Day ${day}, ${phaseNames[phase]} phase, energy ${levelWord(levels.energy).toLowerCase()}, ${ahead}. About this phase`}
          onPress={() => router.push({ pathname: '/phases', params: { phase } })}
          style={{ marginTop: spacer.sp48, gap: spacer.sp8 }}
        >
          <Text role="heading" style={[t.typography.display.xl, { color: t.color.text.neutral.body }]}>Day {day}</Text>
          <Text style={[t.typography.heading.md, { color: t.color.text.neutral.body }]}>{phaseNames[phase]} phase</Text>
          <Text style={[t.typography.body.md, { color: t.color.phase[phase].soft }]}>
            Energy {levelWord(levels.energy).toLowerCase()} · {ahead}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp4, marginTop: spacer.sp4 }}>
            <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext }]}>About this phase</Text>
            <Icon name="chevron-right" size={t.dimension.widthHeight.wh16} color={t.color.text.neutral.subtext} />
          </View>
        </Pressable>

        {/* Rhea floats at the bottom, above the tab bar; events live in Plan. */}
        <View style={{ flex: 1, justifyContent: 'flex-end', paddingTop: spacer.sp24 }}>
          <RheaNote prominent text={lineForToday(phase, day, cycle)} question="How are you feeling?" replies={replies} />
        </View>
      </ScrollView>
    </View>
  );
}
