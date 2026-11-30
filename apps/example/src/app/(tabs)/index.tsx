import {
  Aura,
  cycleDay,
  daysUntilNextPeriod,
  forecast,
  Icon,
  IconButton,
  levelWord,
  phaseFor,
  phaseNames,
  RheaNote,
  useTheme,
} from '@wanderly/ui';
import { LinearGradient } from 'expo-linear-gradient';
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
  const { spacer, margin, container } = t.dimension;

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

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <Aura phase={phase} />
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

        {/* Phase banner: today's phase in its colour, fading into the card colour. Opens the phases guide. */}
        <Pressable
          role="button"
          aria-label={`Day ${day}, ${phaseNames[phase]} phase. About this phase`}
          onPress={() => router.push({ pathname: '/phases', params: { phase } })}
          style={{ marginTop: spacer.sp16 }}
        >
          <LinearGradient
            colors={[t.color.phase[phase].tint, t.color.surface.neutral.base]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={{ padding: container.paddingGap.cardLg, borderRadius: t.radius.lg, gap: spacer.sp4 }}
          >
            <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>
              Day {day} of {cycle.cycleLength} · next period in {daysUntilNextPeriod(today, cycle)} days
            </Text>
            <Text role="heading" style={[t.typography.heading.lg, { color: t.color.text.neutral.body }]}>
              {phaseNames[phase]} phase
            </Text>
            <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>
              Energy {levelWord(levels.energy).toLowerCase()} · Confidence {levelWord(levels.confidence).toLowerCase()} · Focus{' '}
              {levelWord(levels.focus).toLowerCase()}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp4, marginTop: spacer.sp8 }}>
              <Text style={[t.typography.label.md, { color: t.color.phase[phase].soft }]}>About this phase</Text>
              <Icon name="chevron-right" size={t.dimension.widthHeight.wh16} color={t.color.phase[phase].soft} />
            </View>
          </LinearGradient>
        </Pressable>

        {/* Rhea is the centre of Today; events live in Plan. */}
        <View style={{ flex: 1, justifyContent: 'center', gap: spacer.sp12, paddingVertical: spacer.sp24 }}>
          <RheaNote prominent text={lineForToday(phase, day, cycle)} question="How are you feeling?" replies={replies} />
        </View>
      </ScrollView>
    </View>
  );
}
