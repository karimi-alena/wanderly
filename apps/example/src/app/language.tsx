import { MenuItem, ThemeProvider, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ListGroup, ScreenHeader } from '../components/layout';
import { languages, useI18n } from '../i18n';

/** Pick the app's language. Rhea's chat answers in it too. */
export default function LanguageScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { s, lang, setLang } = useI18n();
  const { spacer, margin } = t.dimension;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
    >
      <ScreenHeader title={s.language} backLabel={s.back} onBack={() => router.back()} />
      <ListGroup>
        {languages.map((l) => (
          // Each language's name in a font that has its letters, whatever the app's language.
          <ThemeProvider key={l.lang} brand={t.brand} cyrillic={l.lang === 'ru'}>
            <MenuItem label={l.name} trailing={null} checked={lang === l.lang} onPress={() => setLang(l.lang)} />
          </ThemeProvider>
        ))}
      </ListGroup>
    </ScrollView>
  );
}
