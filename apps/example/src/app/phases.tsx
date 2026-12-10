import { Button, cycleDay, forecast, IconButton, LevelMeter, phaseFor, phases, useTheme, type Phase } from '@wanderly/ui';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, type ComponentRef } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../i18n';
import { phaseDays } from '../phases';
import { useProfile } from '../profile';
import { dayGuide } from '../rhea';

/** Your phases: one card per phase with her days, what's going on, how she may feel and what to plan. */
export default function PhasesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { cycle } = useProfile();
  const { s } = useI18n();
  const { spacer, margin, container } = t.dimension;
  const today = cycleDay(new Date(), cycle);
  const current = phaseFor(today, cycle);
  // Opened from a chosen day on Plan, scroll to that day's phase; otherwise to today's.
  const { phase: asked } = useLocalSearchParams<{ phase?: Phase }>();
  const focus: Phase = asked && phases.includes(asked) ? asked : current;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const days = phaseDays(cycle);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/plan'));
  // Close this sheet first, then switch to the chat tab. Pushing from here left the sheet open,
  // invisible, over the chat, where it caught taps meant for the chat's header.
  const ask = (p: Phase) => {
    if (router.canDismiss()) router.dismissAll();
    router.navigate({ pathname: '/rhea', params: { first: s.askPhaseMessage(s.phase[p]) } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <View
        style={{
          paddingTop: insets.top + spacer.sp8,
          paddingHorizontal: margin.screen,
          paddingBottom: spacer.sp8,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-end',
        }}
      >
        <IconButton glass icon="close" label={s.close} onPress={close} />
      </View>
      <ScrollView
        ref={scroll}
        contentContainerStyle={{ paddingHorizontal: margin.screen, paddingBottom: insets.bottom + spacer.sp24, gap: spacer.sp16 }}
      >
        <View style={{ gap: spacer.sp8 }}>
          <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>{s.yourPhases}</Text>
          <Text style={[t.typography.body.md, { color: t.color.text.neutral.subtext }]}>
            {s.phasesIntro(cycle.cycleLength)}
          </Text>
        </View>

        {phases.map((p) => {
          const [from, to] = days[p];
          // A day in the middle of the phase, for its typical levels and ideas.
          const mid = p === 'luteal' ? from + 1 : Math.round((from + to) / 2);
          const levels = forecast(mid, cycle);
          const guide = dayGuide(s, mid, cycle);
          const here = p === current;
          return (
            <View
              key={p}
              onLayout={(e) => {
                if (p === focus && p !== 'menstrual') scroll.current?.scrollTo({ y: e.nativeEvent.layout.y - spacer.sp8, animated: false });
              }}
            >
              <LinearGradient
                colors={[t.color.phase[p].tint, t.color.surface.neutral.base]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.6, y: 0.6 }}
                style={{
                  padding: container.paddingGap.cardLg,
                  borderRadius: t.radius.lg,
                  gap: spacer.sp16,
                  borderWidth: here ? t.borderWidth.thick : 0,
                  borderColor: t.color.phase[p].solid,
                }}
              >
                <View style={{ gap: spacer.sp4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp8 }}>
                    <Text style={[t.typography.body.sm, { flex: 1, color: t.color.text.neutral.subtext }]}>
                      {s.dayRange(from, to)}
                    </Text>
                    {here && (
                      <View style={{ paddingHorizontal: spacer.sp8, paddingVertical: spacer.sp2, borderRadius: t.radius.full, backgroundColor: t.color.phase[p].solid }}>
                        <Text style={[t.typography.caption, { color: t.color.text.brand.onSolid }]}>{s.youreHere(today)}</Text>
                      </View>
                    )}
                  </View>
                  <Text role="heading" style={[t.typography.heading.lg, { color: t.color.text.neutral.body }]}>
                    {s.phase[p]}
                  </Text>
                </View>

                <View style={{ gap: spacer.sp8 }}>
                  <Text style={[t.typography.body.md, { color: t.color.text.neutral.body }]}>{s.phaseNotes[p].happening}</Text>
                  <Text style={[t.typography.body.md, { color: t.color.text.neutral.subtext }]}>{s.phaseNotes[p].feel}</Text>
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacer.sp12, columnGap: spacer.sp16 }}>
                  {(
                    [
                      [s.energy, levels.energy],
                      [s.confidence, levels.confidence],
                      [s.social, levels.social],
                      [s.focus, levels.focus],
                    ] as const
                  ).map(([label, value]) => (
                    <View key={label} style={{ flexBasis: '45%', flexGrow: 1 }}>
                      <LevelMeter label={label} value={value} />
                    </View>
                  ))}
                </View>

                <View style={{ flexDirection: 'row', gap: spacer.sp16 }}>
                  {(
                    [
                      [s.planFor, guide.goodFor],
                      [s.protect, guide.goEasyOn],
                    ] as const
                  ).map(([label, items]) => (
                    <View key={label} style={{ flex: 1, gap: spacer.sp4 }}>
                      <Text style={[t.typography.caption, { color: t.color.text.neutral.muted }]}>{label}</Text>
                      {items.map((item) => (
                        <Text key={item} style={[t.typography.body.sm, { color: t.color.text.neutral.body }]}>
                          {item}
                        </Text>
                      ))}
                    </View>
                  ))}
                </View>

                <View style={{ alignItems: 'flex-start' }}>
                  <Button variant="secondary" size="small" icon="chat" label={s.askAboutPhase} onPress={() => ask(p)} />
                </View>
              </LinearGradient>
            </View>
          );
        })}

        <Text style={[t.typography.caption, { color: t.color.text.neutral.muted, textAlign: 'center' }]}>
          {s.phasesNote}
        </Text>
      </ScrollView>
    </View>
  );
}
