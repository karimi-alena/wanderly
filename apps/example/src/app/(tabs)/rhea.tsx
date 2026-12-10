import { ChatBubble, Chip, Composer, cycleDay, IconButton, MemoryPill, RheaAvatar, useTheme } from '@wanderly/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChat } from '../../chat';
import { useI18n } from '../../i18n';
import { useProfile } from '../../profile';
import { useVoiceRecorder } from '../../voice';

export default function RheaScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { cycle } = useProfile();
  const { s } = useI18n();
  const { messages, thinking, send, sendVoice } = useChat();
  const [draft, setDraft] = useState('');
  const voice = useVoiceRecorder();
  const scroll = useRef<ScrollViewInstance>(null);
  const { spacer, margin } = t.dimension;
  const day = cycleDay(new Date(), cycle);
  // Onboarding hands over what's coming up as the first message, so Rhea can save it.
  const { first } = useLocalSearchParams<{ first?: string }>();
  const router = useRouter();
  useEffect(() => {
    // Skip if it was already sent (e.g. the screen reloads with the same link).
    if (first && !messages.some((m) => m.from === 'me' && m.text === first)) {
      send(first);
      router.setParams({ first: undefined });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first]);
  const last = messages[messages.length - 1];

  useEffect(() => {
    scroll.current?.scrollToEnd({ animated: true });
  }, [messages.length, thinking]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}>
      <View style={{ paddingTop: insets.top + spacer.sp8, paddingHorizontal: margin.screen, paddingBottom: spacer.sp12, flexDirection: 'row', alignItems: 'center', gap: spacer.sp12 }}>
        <RheaAvatar />
        <View style={{ flex: 1 }}>
          <Text style={[t.typography.heading.sm, { color: t.color.text.neutral.body }]}>Rhea</Text>
          <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>
            {thinking ? s.typing : s.knowsDay(day)}
          </Text>
        </View>
        <IconButton glass icon="waveform" label={s.speakingMode} onPress={() => {
            console.warn('[speaking] open button tapped');
            router.push('/talk');
          }} />
      </View>

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: margin.screen, paddingVertical: spacer.sp8, gap: spacer.sp12 }}>
        {messages.map((m) =>
          m.from === 'system' ? (
            <MemoryPill key={m.id} label={m.text ?? ''} />
          ) : (
            <ChatBubble key={m.id} from={m.from} text={m.text} voice={m.voice} />
          ),
        )}
        {last?.from === 'rhea' && last.replies && !thinking && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacer.sp8 }}>
            {last.replies.map((r) => (
              <Chip key={r} label={r} onPress={() => send(r)} />
            ))}
          </View>
        )}
      </ScrollView>

      <View style={{ paddingHorizontal: margin.screen, paddingTop: spacer.sp8, gap: spacer.sp8 }}>
        {voice.problem ? (
          <Text role="alert" style={[t.typography.caption, { color: t.color.text.neutral.subtext, textAlign: 'center' }]}>
            {voice.problem === 'denied' ? s.voiceDenied : voice.problem === 'short' ? s.voiceShort : s.voiceFailed}
          </Text>
        ) : null}
        <Composer
          value={draft}
          onChangeText={setDraft}
          recording={voice.recording}
          onSend={() => {
            send(draft);
            setDraft('');
          }}
          onMicPressIn={voice.start}
          onMicPressOut={async () => {
            const note = await voice.stop();
            if (note) sendVoice(note);
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
