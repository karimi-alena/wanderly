import { AuroraSky, Button, cycleDay, forecast, Input, phaseFor, RheaAvatar, useTheme } from '@wanderly/ui';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { eraseEverything } from '../account-actions';
import { useAuth } from '../auth';
import { useChat } from '../chat';
import { FormError } from '../components/layout';
import { useI18n } from '../i18n';
import { useProfile } from '../profile';

/**
 * Log in with email and password. With Face ID turned on, the scan starts by itself when the
 * screen opens, and a button can start it again.
 */
export default function LoginScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const auth = useAuth();
  const profile = useProfile();
  const chat = useChat();
  const { s } = useI18n();
  const { spacer, margin } = t.dimension;
  const [email, setEmail] = useState(auth.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const day = cycleDay(new Date(), profile.cycle);

  const enter = () => router.replace('/');
  const faceId = async () => {
    if (await auth.unlockWithFaceId(s.faceIdPrompt)) enter();
  };
  // Ask for Face ID once, as soon as the screen opens.
  const asked = useRef(false);
  useEffect(() => {
    if (auth.faceId && !asked.current) {
      asked.current = true;
      faceId();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.faceId]);

  if (!profile.onboarded || !auth.email) return <Redirect href="/onboarding" />;
  if (auth.canEnter) return <Redirect href="/" />;

  const logIn = async () => {
    if (await auth.logIn(email, password)) enter();
    else setError(s.errLogin);
  };
  const startOver = async () => {
    if (!confirming) return setConfirming(true);
    await eraseEverything(auth, profile, chat.clear);
    router.replace('/onboarding');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <AuroraSky phase={phaseFor(day, profile.cycle)} energy={forecast(day, profile.cycle).energy} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingTop: insets.top + spacer.sp48, paddingHorizontal: margin.screen, paddingBottom: Math.max(insets.bottom, spacer.sp16) + spacer.sp8, gap: spacer.sp16 }}
      >
        <View style={{ gap: spacer.sp12, marginBottom: spacer.sp16 }}>
          <RheaAvatar />
          <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>{s.welcomeBack}</Text>
          <Text style={[t.typography.body.md, { color: t.color.text.neutral.subtext }]}>{s.loginBody}</Text>
        </View>
        <Input label={s.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" />
        <Input label={s.password} value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={logIn} />
        <FormError>{error}</FormError>
        <Button size="large" fullWidth label={s.logIn} disabled={!email || !password} onPress={logIn} />
        {auth.faceId && <Button size="large" variant="secondary" fullWidth label={s.useFaceId} onPress={faceId} />}
        <Button variant="ghost" fullWidth label={s.forgotPassword} onPress={() => setForgot((f) => !f)} />
        {forgot && (
          <View style={{ gap: spacer.sp8 }}>
            <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>{s.forgotBody}</Text>
            <Button variant="secondary" fullWidth label={confirming ? s.startOverConfirm : s.startOver} onPress={startOver} />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
