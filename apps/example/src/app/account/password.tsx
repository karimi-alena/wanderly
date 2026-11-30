import { Button, Input, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MIN_PASSWORD, useAuth } from '../../auth';
import { FormError, ScreenHeader } from '../../components/layout';
import { useI18n } from '../../i18n';

/** Change the password: current one, then the new one twice. */
export default function ChangePasswordScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const auth = useAuth();
  const { s } = useI18n();
  const { spacer, margin } = t.dimension;
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (!(await auth.checkPassword(current))) return setError(s.errWrongPassword);
    if (next.length < MIN_PASSWORD) return setError(s.errPasswordShort);
    if (next !== repeat) return setError(s.errPasswordMatch);
    await auth.changePassword(next);
    router.back();
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
    >
      <ScreenHeader title={s.changePassword} backLabel={s.back} onBack={() => router.back()} />
      <Input label={s.currentPassword} value={current} onChangeText={setCurrent} secureTextEntry autoComplete="current-password" textContentType="password" autoFocus />
      <Input label={s.newPassword} value={next} onChangeText={setNext} secureTextEntry autoComplete="new-password" textContentType="newPassword" hint={s.passwordHint} />
      <Input label={s.confirmPassword} value={repeat} onChangeText={setRepeat} secureTextEntry autoComplete="new-password" textContentType="newPassword" onSubmitEditing={save} />
      <FormError>{error}</FormError>
      <Button size="large" fullWidth label={s.save} disabled={!current || !next || !repeat} onPress={save} />
    </ScrollView>
  );
}
