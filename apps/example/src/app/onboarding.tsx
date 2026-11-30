import { addDays, Aura, Button, Checkbox, Chip, IconButton, Input, RheaAvatar, Stepper, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfile } from '../profile';

const STEPS = ['welcome', 'name', 'period', 'lengths', 'coming-up', 'privacy'] as const;
type Step = (typeof STEPS)[number];

// "Not sure" puts the start two weeks back: the middle of a typical cycle, so the forecast
// is never more than about a week off until she logs her next period.
const UNSURE_DAYS_AGO = 14;
const RECENT_DAYS = 40;

const dayLabel = (d: Date, i: number) =>
  i === 0 ? 'Today' : i === 1 ? 'Yesterday' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export default function OnboardingScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const profile = useProfile();
  const { spacer, margin } = t.dimension;

  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState('');
  const [start, setStart] = useState<Date | null>(null);
  const [unsure, setUnsure] = useState(false);
  const [periodLength, setPeriodLength] = useState(5);
  const [cycleLength, setCycleLength] = useState(28);
  const [comingUp, setComingUp] = useState('');
  const [agreed, setAgreed] = useState(false);

  const index = STEPS.indexOf(step);
  const today = new Date();
  const recent = Array.from({ length: RECENT_DAYS }, (_, i) => addDays(today, -i));

  const canContinue =
    step === 'name' ? name.trim().length > 0 : step === 'period' ? !!start || unsure : step === 'privacy' ? agreed : true;

  const finish = () => {
    profile.complete({
      name,
      lastPeriodStart: unsure || !start ? addDays(today, -UNSURE_DAYS_AGO) : start,
      estimatedStart: unsure || !start,
      periodLength,
      cycleLength,
    });
    const first = comingUp.trim();
    // With something coming up, land in the chat so Rhea can save it and plan around it.
    if (first) router.replace({ pathname: '/rhea', params: { first } });
    else router.replace('/');
  };
  const next = () => (index === STEPS.length - 1 ? finish() : setStep(STEPS[index + 1]));
  const back = () => setStep(STEPS[Math.max(0, index - 1)]);

  const title = (text: string) => (
    <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>{text}</Text>
  );
  const body = (text: string) => <Text style={[t.typography.body.md, { color: t.color.text.neutral.subtext }]}>{text}</Text>;

  let content: ReactNode;
  if (step === 'welcome') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        <RheaAvatar />
        {title("Hi, I'm Rhea")}
        {body(
          "Your bestie who knows your cycle. Tell me how you feel, and I'll help you plan big moments for your strongest days and keep the low days soft.",
        )}
      </View>
    );
  } else if (step === 'name') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title('What should I call you?')}
        <Input label="Your name" value={name} onChangeText={setName} placeholder="Mia" autoFocus autoCapitalize="words" returnKeyType="next" onSubmitEditing={() => canContinue && next()} />
      </View>
    );
  } else if (step === 'period') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title('When did your last period start?')}
        {body('Pick the first day of bleeding. An estimate is fine.')}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacer.sp8 }}>
          {recent.map((d, i) => (
            <Chip
              key={i}
              label={dayLabel(d, i)}
              selected={!unsure && !!start && +start === +d}
              onPress={() => {
                setStart(d);
                setUnsure(false);
              }}
            />
          ))}
          <Chip
            label="I'm not sure"
            selected={unsure}
            onPress={() => {
              setUnsure(true);
              setStart(null);
            }}
          />
        </View>
      </View>
    );
  } else if (step === 'lengths') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title('Your usual rhythm')}
        {body("Not sure? Keep the usual numbers. I'll learn your real rhythm as we go.")}
        <Stepper label="Period length" description="Days of bleeding" value={periodLength} onChange={setPeriodLength} min={2} max={10} />
        <Stepper label="Cycle length" description="From one period to the next" value={cycleLength} onChange={setCycleLength} min={21} max={40} />
      </View>
    );
  } else if (step === 'coming-up') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title('Anything big coming up?')}
        {body("A wedding, a trip, a big work day? Tell me and I'll remember it and plan around your energy.")}
        <Input
          label="Coming up"
          value={comingUp}
          onChangeText={setComingUp}
          placeholder="My best friend's wedding on 19 December"
          hint="Optional. You can always tell me later."
          multiline
        />
      </View>
    );
  } else {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title('Before we start')}
        {body(
          "Your cycle details, memories and our chats stay on this phone. When you message me, your words and today's cycle context go to my AI to write a reply, and aren't stored there.",
        )}
        {body("I'm a friend, not a doctor. My forecasts are estimates, not contraception or medical advice.")}
        <Checkbox label="I understand and want to continue" checked={agreed} onChange={setAgreed} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <Aura phase={step === 'welcome' ? 'luteal' : 'follicular'} height={320} />
      <View style={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, flexDirection: 'row', alignItems: 'center', gap: spacer.sp12, minHeight: t.dimension.container.touchTarget.min + spacer.sp8 }}>
        {index > 0 ? <IconButton glass icon="chevron-left" label="Back" onPress={back} /> : <View style={{ width: t.dimension.container.touchTarget.min }} />}
        <View role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={index + 1} style={{ flex: 1, flexDirection: 'row', gap: spacer.sp4 }}>
          {STEPS.map((s, i) => (
            <View
              key={s}
              style={{
                flex: 1,
                height: spacer.sp4,
                borderRadius: t.radius.full,
                backgroundColor: i <= index ? t.color.text.brand.active : t.color.surface.neutral.dim,
              }}
            />
          ))}
        </View>
        <View style={{ width: t.dimension.container.touchTarget.min }} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: margin.screen, paddingTop: spacer.sp48, paddingBottom: spacer.sp24 }}>
        {content}
      </ScrollView>
      <View style={{ paddingHorizontal: margin.screen, paddingTop: spacer.sp8, paddingBottom: Math.max(insets.bottom, spacer.sp16), gap: spacer.sp8 }}>
        <Button
          size="large"
          fullWidth
          label={step === 'welcome' ? "Let's begin" : step === 'privacy' ? 'Start with Rhea' : step === 'coming-up' && !comingUp.trim() ? 'Skip for now' : 'Continue'}
          disabled={!canContinue}
          onPress={next}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
