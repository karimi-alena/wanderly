import { Button, Input, MenuItem, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { eraseEverything } from '../../account-actions';
import { isEmail, MIN_PASSWORD, useAuth } from '../../auth';
import { useChat } from '../../chat';
import { FormError, ListGroup, ScreenHeader, SwitchRow } from '../../components/layout';
import { useI18n } from '../../i18n';
import { useProfile } from '../../profile';

/** Account settings: email, password, Face ID, and deleting the account. */
export default function AccountScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const auth = useAuth();
  const profile = useProfile();
  const chat = useChat();
  const { s } = useI18n();
  const { spacer, margin, container } = t.dimension;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const section = (title: string) => (
    <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext, marginTop: spacer.sp8 }]}>{title}</Text>
  );

  const create = async () => {
    if (!isEmail(email)) return setError(s.errEmail);
    if (password.length < MIN_PASSWORD) return setError(s.errPasswordShort);
    setError(null);
    await auth.createAccount(email, password);
  };

  const remove = async () => {
    if (!confirming) return setConfirming(true);
    await eraseEverything(auth, profile, chat.clear);
    router.replace('/onboarding');
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, paddingBottom: insets.bottom + spacer.sp24, gap: spacer.sp12 }}
    >
      <ScreenHeader title={s.accountSettings} backLabel={s.back} onBack={() => router.back()} />

      {!auth.email ? (
        // Users from before accounts: add an email and password here.
        <View style={{ gap: spacer.sp16, padding: container.paddingGap.cardLg, borderRadius: t.radius.lg, backgroundColor: t.color.surface.neutral.base }}>
          <View style={{ gap: spacer.sp4 }}>
            <Text style={[t.typography.heading.sm, { color: t.color.text.neutral.body }]}>{s.noAccountTitle}</Text>
            <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>{s.noAccountBody}</Text>
          </View>
          <Input label={s.email} value={email} onChangeText={setEmail} placeholder={s.emailPlaceholder} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" />
          <Input label={s.password} value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" textContentType="newPassword" hint={s.passwordHint} />
          <FormError>{error}</FormError>
          <Button fullWidth label={s.createAccount} onPress={create} />
        </View>
      ) : (
        <>
          {section(s.signIn)}
          <ListGroup>
            <MenuItem label={s.email} trailing={auth.email} onPress={() => router.push('/account/email')} />
            <MenuItem label={s.password} trailing="••••••••" onPress={() => router.push('/account/password')} />
          </ListGroup>

          {section(s.security)}
          <ListGroup>
            <SwitchRow
              label={s.faceId}
              hint={auth.faceIdAvailable ? s.faceIdHint : s.faceIdUnavailable}
              value={auth.faceId}
              disabled={!auth.faceIdAvailable}
              onChange={(on) => auth.setFaceId(on, s.faceIdPrompt)}
            />
          </ListGroup>
        </>
      )}

      <View style={{ gap: spacer.sp8, marginTop: spacer.sp24 }}>
        <Button variant="ghost" fullWidth label={confirming ? s.deleteConfirm : s.deleteAccount} onPress={remove} />
        {confirming && <FormError>{s.deleteBody}</FormError>}
      </View>
    </ScrollView>
  );
}
