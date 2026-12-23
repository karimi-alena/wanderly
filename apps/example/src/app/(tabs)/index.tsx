import {
  AuroraSky,
  cycleDay,
  daysUntilNextPeriod,
  forecast,
  Icon,
  IconButton,
  ovulationDay,
  phaseFor,
  RheaNote,
  useTheme,
} from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChat } from '../../chat';
import { useI18n } from '../../i18n';
import { useProfile } from '../../profile';
import { lineForToday } from '../../rhea';

export default function TodayScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { name, cycle } = useProfile();
  const chat = useChat();
  const { s, formatDay, level } = useI18n();
  const { spacer, margin } = t.dimension;

  const today = new Date();
  const day = cycleDay(today, cycle);
  const phase = phaseFor(day, cycle);
  const levels = forecast(day, cycle);

  // Answering Rhea's question sends it to the chat, where she replies.
  const answer = (message: string) => {
    chat.send(message);
    router.navigate('/rhea');
  };
  const replies = [
    ...s.feelings.map((f) => ({ label: f.label, onPress: () => answer(f.message) })),
    { label: s.other, onPress: () => router.navigate('/rhea') },
  ];

  // What's next: the peak days while they're ahead, then the next period.
  const ov = ovulationDay(cycle);
  const ahead =
    day < ov - 1
      ? s.peakIn(ov - 1 - day)
      : day <= ov + 1
        ? s.peakNow
        : s.nextPeriodIn(daysUntilNextPeriod(today, cycle));
  const phaseName = s.phaseTitle(s.phase[phase]);
  const energyLine = s.levelLine(s.energy, level(levels.energy));

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      {/* The whole screen is the phase: an aurora in its colours, calmer on low-energy days. */}
      <AuroraSky phase={phase} energy={levels.energy} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + spacer.sp12, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
      >
        {/* The bell leads the row: in Expo Go on iPhone, taps in the top-right corner don't reach the app. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp12 }}>
          <IconButton glass icon="notifications" label={s.reminders} />
          <View style={{ flex: 1, gap: spacer.sp2 }}>
            <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>{formatDay(today)}</Text>
            <Text style={[t.typography.heading.sm, { color: t.color.text.neutral.body }]}>{s.hi(name)}</Text>
          </View>
        </View>

        {/* Big day and phase on the sky. Opens the phases guide. */}
        <Pressable
          role="button"
          aria-label={`${s.dayN(day)}, ${phaseName}, ${energyLine}, ${ahead}. ${s.aboutThisPhase}`}
          onPress={() => router.push({ pathname: '/phases', params: { phase } })}
          style={{ marginTop: spacer.sp48, gap: spacer.sp8 }}
        >
          <Text role="heading" style={[t.typography.display.xl, { color: t.color.text.neutral.body }]}>{s.dayN(day)}</Text>
          <Text style={[t.typography.heading.md, { color: t.color.text.neutral.body }]}>{phaseName}</Text>
          <Text style={[t.typography.body.md, { color: t.color.phase[phase].soft }]}>
            {energyLine} · {ahead}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp4, marginTop: spacer.sp4 }}>
            <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext }]}>{s.aboutThisPhase}</Text>
            <Icon name="chevron-right" size={t.dimension.widthHeight.wh16} color={t.color.text.neutral.subtext} />
          </View>
        </Pressable>

        {/* Rhea floats at the bottom, above the tab bar; events live in Plan. */}
        <View style={{ flex: 1, justifyContent: 'flex-end', paddingTop: spacer.sp24 }}>
          <RheaNote prominent text={lineForToday(s, phase, day, cycle)} question={s.howFeeling} replies={replies} />
        </View>
      </ScrollView>
    </View>
  );
}
