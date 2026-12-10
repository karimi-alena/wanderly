import {
  addDays,
  Aura,
  Button,
  CalendarMonth,
  Checkbox,
  Chip,
  cycleDay,
  IconButton,
  Input,
  RheaAvatar,
  Stepper,
  ThemeProvider,
  useTheme,
  type CycleSettings,
} from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isEmail, MIN_PASSWORD, useAuth } from '../auth';
import { phaseBand } from '../calendar';
import { languages, useI18n } from '../i18n';
import { useProfile } from '../profile';

const STEPS = ['welcome', 'name', 'period', 'lengths', 'coming-up', 'account', 'privacy'] as const;
type Step = (typeof STEPS)[number];

// "Not sure" puts the start two weeks back: the middle of a typical cycle, so the forecast
// is never more than about a week off until she logs her next period.
const UNSURE_DAYS_AGO = 14;
// How far back the last-period calendar goes.
const RECENT_DAYS = 60;

export default function OnboardingScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const profile = useProfile();
  const auth = useAuth();
  const { s, lang, setLang, formatShort } = useI18n();
  const { spacer, margin } = t.dimension;

  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState('');
  const [start, setStart] = useState<Date | null>(null);
  const [unsure, setUnsure] = useState(false);
  const [periodLength, setPeriodLength] = useState(5);
  const [cycleLength, setCycleLength] = useState(28);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<{ title: string; date: Date }[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);

  const index = STEPS.indexOf(step);
  const today = new Date();

  const accountReady = isEmail(email) && password.length >= MIN_PASSWORD;
  const canContinue =
    step === 'name'
      ? name.trim().length > 0
      : step === 'period'
        ? !!start || unsure
        : step === 'account'
          ? accountReady
          : step === 'privacy'
            ? agreed
            : true;

  const lastPeriodStart = unsure || !start ? addDays(today, -UNSURE_DAYS_AGO) : start;
  const cycle: CycleSettings = { lastPeriodStart, cycleLength, periodLength };

  const addEvent = () => {
    if (!eventTitle.trim() || !eventDate) return;
    setEvents((list) => [...list, { title: eventTitle.trim(), date: eventDate }].sort((a, b) => +a.date - +b.date));
    setEventTitle('');
    setEventDate(null);
  };

  const finish = async () => {
    await auth.createAccount(email, password);
    profile.complete({ name, lastPeriodStart, estimatedStart: unsure || !start, periodLength, cycleLength });
    // Save the events right away, then land in the chat so Rhea writes a plan for each.
    for (const e of events) profile.remember(e.title, e.date);
    if (events.length) {
      const list = events.map((e) => s.eventOnDate(e.title, formatShort(e.date))).join(', ');
      router.replace({ pathname: '/rhea', params: { first: s.comingUpMessage(list) } });
    } else router.replace('/');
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
        {title(s.welcomeTitle)}
        {body(s.welcomeBody)}
        {/* Language first, so the rest of onboarding reads right. */}
        <View style={{ flexDirection: 'row', gap: spacer.sp8 }}>
          {languages.map((l) => (
            // Each language's name in a font that has its letters, whatever the app's language.
            <ThemeProvider key={l.lang} brand={t.brand} cyrillic={l.lang === 'ru'}>
              <Chip label={l.name} selected={lang === l.lang} onPress={() => setLang(l.lang)} />
            </ThemeProvider>
          ))}
        </View>
      </View>
    );
  } else if (step === 'name') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title(s.nameTitle)}
        <Input label={s.yourName} value={name} onChangeText={setName} placeholder={s.namePlaceholder} autoFocus autoCapitalize="words" returnKeyType="next" onSubmitEditing={() => canContinue && next()} />
      </View>
    );
  } else if (step === 'period') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title(s.periodTitle)}
        {body(s.periodBody)}
        <CalendarMonth
          selected={unsure ? null : start}
          onSelect={(d) => {
            setStart(d);
            setUnsure(false);
          }}
          minDate={addDays(today, -RECENT_DAYS)}
          maxDate={today}
        />
        <View style={{ flexDirection: 'row' }}>
          <Chip
            label={s.notSure}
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
        {title(s.rhythmTitle)}
        {body(s.rhythmBody)}
        <Stepper label={s.periodLength} description={s.periodLengthHint} value={periodLength} onChange={setPeriodLength} min={2} max={10} />
        <Stepper label={s.cycleLength} description={s.cycleLengthHint} value={cycleLength} onChange={setCycleLength} min={21} max={40} />
      </View>
    );
  } else if (step === 'coming-up') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title(s.comingUpTitle)}
        {body(s.comingUpBody)}
        {events.length > 0 && (
          <View style={{ gap: spacer.sp8 }}>
            {events.map((e, i) => (
              <View
                key={`${e.title}-${+e.date}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacer.sp12,
                  paddingLeft: spacer.sp16,
                  borderRadius: t.radius.lg,
                  backgroundColor: t.color.surface.neutral.base,
                }}
              >
                <View style={{ flex: 1, paddingVertical: spacer.sp12 }}>
                  <Text style={[t.typography.body.md, { color: t.color.text.neutral.body }]}>{e.title}</Text>
                  <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>
                    {formatShort(e.date)} · {s.dayN(cycleDay(e.date, cycle))}
                  </Text>
                </View>
                <IconButton icon="close" label={s.remove(e.title)} onPress={() => setEvents((l) => l.filter((_, j) => j !== i))} />
              </View>
            ))}
          </View>
        )}
        <Input label={s.whatsHappening} value={eventTitle} onChangeText={setEventTitle} placeholder={s.weddingPlaceholder} />
        <CalendarMonth selected={eventDate} onSelect={setEventDate} minDate={today} band={phaseBand(t, cycle)} />
      </View>
    );
  } else if (step === 'account') {
    content = (
      <View style={{ gap: spacer.sp16 }}>
        {title(s.accountTitle)}
        {body(s.accountBody)}
        <Input
          label={s.email}
          value={email}
          onChangeText={setEmail}
          placeholder={s.emailPlaceholder}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="username"
          error={email.length > 3 && !isEmail(email) && email.includes('.') ? s.errEmail : undefined}
        />
        <Input
          label={s.password}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          hint={s.passwordHint}
          returnKeyType="next"
          onSubmitEditing={() => canContinue && next()}
        />
      </View>
    );
  } else {
    // Centred on the screen; the agreement sits with the button in the footer.
    content = (
      <View style={{ flex: 1, justifyContent: 'center', gap: spacer.sp16 }}>
        {title(s.privacyTitle)}
        {body(s.privacyBody1)}
        {body(s.privacyBody2)}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <Aura phase={step === 'welcome' ? 'luteal' : 'follicular'} height={320} />
      <View style={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, flexDirection: 'row', alignItems: 'center', gap: spacer.sp12, minHeight: t.dimension.container.touchTarget.min + spacer.sp8 }}>
        {index > 0 ? <IconButton glass icon="chevron-left" label={s.back} onPress={back} /> : <View style={{ width: t.dimension.container.touchTarget.min }} />}
        <View role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={index + 1} style={{ flex: 1, flexDirection: 'row', gap: spacer.sp4 }}>
          {STEPS.map((st, i) => (
            <View
              key={st}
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
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: margin.screen, paddingTop: spacer.sp16, paddingBottom: spacer.sp16 }}>
        {content}
      </ScrollView>
      <View style={{ paddingHorizontal: margin.screen, paddingTop: spacer.sp8, paddingBottom: Math.max(insets.bottom, spacer.sp16), gap: spacer.sp8 }}>
        {step === 'privacy' && <Checkbox label={s.agree} checked={agreed} onChange={setAgreed} />}
        {step === 'coming-up' && (
          // Kept in the fixed footer so it's never cut off by the calendar above.
          // Adding is the main action on this step; Skip / Continue below stays secondary.
          <Button
            size="large"
            fullWidth
            label={eventDate ? s.addFor(formatShort(eventDate)) : s.pickADay}
            disabled={!eventTitle.trim() || !eventDate}
            onPress={addEvent}
          />
        )}
        <Button
          size="large"
          fullWidth
          variant={step === 'coming-up' ? 'secondary' : 'primary'}
          label={step === 'welcome' ? s.letsBegin : step === 'privacy' ? s.startWithRhea : step === 'coming-up' && !events.length ? s.skipForNow : s.continue}
          disabled={!canContinue}
          onPress={next}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
