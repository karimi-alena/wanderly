import { ThemeProvider, useBrandFonts } from '@wanderly/ui';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../auth';
import { BrandStateProvider, useBrandState } from '../brand';
import { ChatProvider } from '../chat';
import { I18nProvider, useI18n } from '../i18n';
import { ProfileProvider } from '../profile';
import { RheaVoiceProvider } from '../rhea-voice';

function ThemedStack() {
  const { brand } = useBrandState();
  const { lang } = useI18n();
  return (
    <ThemeProvider brand={brand} cyrillic={lang === 'ru'}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="phases" options={{ presentation: 'modal' }} />
        <Stack.Screen name="login" options={{ gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="talk" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const fontsLoaded = useBrandFonts();
  if (!fontsLoaded) return null;
  return (
    <SafeAreaProvider>
      <BrandStateProvider>
        <I18nProvider>
          <AuthProvider>
            <ProfileProvider>
              <ChatProvider>
                <RheaVoiceProvider>
                  <ThemedStack />
                </RheaVoiceProvider>
              </ChatProvider>
            </ProfileProvider>
          </AuthProvider>
        </I18nProvider>
      </BrandStateProvider>
    </SafeAreaProvider>
  );
}
