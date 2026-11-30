import { Button, Input, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isEmail, useAuth } from '../../auth';
import { FormError, ScreenHeader } from '../../components/layout';
import { useI18n } from '../../i18n';

/** Change the login email; asks for the current password first. */
export default function ChangeEmailScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const auth = useAuth();
  const { s } = useI18n();
  const { spacer, margin } = t.dimension;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (!isEmail(email)) return setError(s.errEmail);
    if (!(await auth.checkPassword(password))) return setError(s.errWrongPassword);
    auth.changeEmail(email);
    router.back();
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
    >
      <ScreenHeader title={s.changeEmail} backLabel={s.back} onBack={() => router.back()} />
      <Input label={s.newEmail} value={email} onChangeText={setEmail} placeholder={auth.email ?? s.emailPlaceholder} keyboardType="email-address" autoCapitalize="none" autoComplete="email" autoFocus />
      <Input label={s.currentPassword} value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" onSubmitEditing={save} />
      <FormError>{error}</FormError>
      <Button size="large" fullWidth label={s.save} disabled={!email || !password} onPress={save} />
    </ScrollView>
  );
}
