import { IconButton, MenuItem, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FormError, ListGroup, Note, ScreenHeader } from '../components/layout';
import { useI18n } from '../i18n';
import { russianVoices, useRheaVoice, useVoicePreview } from '../rhea-voice';

/** Pick the voice Rhea speaks Russian with. The button before each name plays a sample. */
export default function VoiceScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { s } = useI18n();
  const { voice, setVoice } = useRheaVoice();
  const { playing, problem, toggle } = useVoicePreview();
  const { spacer, margin } = t.dimension;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp16 }}
    >
      <ScreenHeader title={s.rheaVoice} backLabel={s.back} onBack={() => router.back()} />
      <Note>{s.rheaVoiceBody}</Note>
      <ListGroup>
        {russianVoices.map((v) => {
          const name = s.voiceNames[v];
          const on = playing === v;
          return (
            <View key={v} style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: spacer.sp8 }}>
              <IconButton
                icon={on ? 'waveform' : 'play'}
                tone={on ? 'brand' : 'body'}
                label={on ? s.stopVoice(name) : s.playVoice(name)}
                onPress={() => toggle(v)}
              />
              <View style={{ flex: 1 }}>
                <MenuItem label={name} trailing={null} checked={voice === v} onPress={() => setVoice(v)} />
              </View>
            </View>
          );
        })}
      </ListGroup>
      <FormError>{problem && (problem === 'failed' ? s.voicePreviewFailed : s.speaking.unavailable)}</FormError>
    </ScrollView>
  );
}
