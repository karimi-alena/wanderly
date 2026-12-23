import { Button, MenuItem, useTheme } from '@wanderly/ui';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../auth';
import { Caption, FormError, ListGroup } from '../../components/layout';
import { languages, useI18n } from '../../i18n';
import { useProfile } from '../../profile';
import { useRheaVoice } from '../../rhea-voice';

/** You: your cycle settings, app settings, account, log out and the app version. */
export default function YouScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { name, cycle } = useProfile();
  const auth = useAuth();
  const { s, lang, formatShort } = useI18n();
  const { voice } = useRheaVoice();
  const [logoutHint, setLogoutHint] = useState<string | null>(null);
  const { spacer, margin } = t.dimension;
  const section = (title: string) => (
    <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext, marginTop: spacer.sp8 }]}>{title}</Text>
  );
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const logOut = () => {
    // Without an account there'd be no way back in, so ask for one first.
    if (!auth.email) {
      setLogoutHint(s.needAccountToLogOut);
      router.push('/account');
      return;
    }
    auth.logOut();
    router.replace('/login');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + spacer.sp12, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp12 }}
    >
      <View style={{ gap: spacer.sp4 }}>
        <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>{name}</Text>
        {auth.email && <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>{auth.email}</Text>}
      </View>

      {section(s.yourCycle)}
      <ListGroup>
        <MenuItem icon="cycle" label={s.lastPeriod} trailing={formatShort(cycle.lastPeriodStart)} onPress={() => router.push('/cycle')} />
        <MenuItem icon="cycle" label={s.cycleLength} trailing={s.days(cycle.cycleLength)} onPress={() => router.push('/cycle')} />
        <MenuItem icon="cycle" label={s.periodLength} trailing={s.days(cycle.periodLength)} onPress={() => router.push('/cycle')} />
        <MenuItem icon="info" label={s.aboutYourPhases} onPress={() => router.push('/phases')} />
      </ListGroup>

      {section(s.settings)}
      <ListGroup>
        <MenuItem icon="explore" label={s.language} trailing={languages.find((l) => l.lang === lang)?.name} onPress={() => router.push('/language')} />
        {/* Only Russian has voices to choose from. */}
        {lang === 'ru' && <MenuItem icon="waveform" label={s.rheaVoice} trailing={s.voiceNames[voice]} onPress={() => router.push('/voice')} />}
      </ListGroup>

      {section(s.account)}
      <ListGroup>
        <MenuItem icon="profile" label={s.accountSettings} onPress={() => router.push('/account')} />
      </ListGroup>

      <View style={{ flex: 1, justifyContent: 'flex-end', gap: spacer.sp12, paddingTop: spacer.sp32 }}>
        <FormError>{logoutHint}</FormError>
        <Button variant="secondary" fullWidth label={s.logOut} onPress={logOut} />
        <Caption center>{s.version(version)}</Caption>
      </View>
    </ScrollView>
  );
}
