import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { brandGradient } from '../effects';
import { useUiStrings } from '../locale';
import { useTheme } from '../theme';
import { Icon } from '../components/Icon';

export type ChatVoice = {
  /** e.g. "0:12". */
  duration: string;
  /** What was said; shown under the waveform. */
  transcript?: string;
};

export type ChatBubbleProps = {
  from: 'me' | 'rhea';
  text?: string;
  /** A voice message (yours), or Rhea's spoken reply when `from` is rhea. */
  voice?: ChatVoice;
  /** Plays Rhea's voice reply. */
  onListen?: () => void;
};

// A fixed waveform shape; real recordings will supply their own levels.
const WAVE = [6, 12, 18, 10, 16, 8, 14, 6, 12, 18, 10, 6, 14, 8, 12, 4, 8];

function Waveform({ color }: { color: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.dimension.spacer.sp2, height: t.dimension.widthHeight.wh20 }}>
      {WAVE.map((h, i) => (
        <View key={i} style={{ width: t.borderWidth.thick + 1, height: h, borderRadius: t.radius.full, backgroundColor: color }} />
      ))}
    </View>
  );
}

/** One chat message. Yours sit on the brand gradient, Rhea's on a dark card. */
export function ChatBubble({ from, text, voice, onListen }: ChatBubbleProps) {
  const t = useTheme();
  const s = useUiStrings();
  const { spacer, widthHeight } = t.dimension;
  const mine = from === 'me';
  const fg = mine ? t.color.button.primary.content : t.color.text.neutral.body;
  const big = t.radius.lg;
  const small = t.radius.sm;
  const shape = {
    borderTopLeftRadius: big,
    borderTopRightRadius: big,
    borderBottomLeftRadius: mine ? big : small,
    borderBottomRightRadius: mine ? small : big,
  };

  let body: ReactNode;
  if (mine && voice) {
    body = (
      <View style={{ gap: spacer.sp6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp8 }}>
          <Icon name="play" color={fg} size={widthHeight.wh16} />
          <Waveform color={fg} />
          <Text style={[t.typography.caption, { color: fg }]}>{voice.duration}</Text>
        </View>
        {voice.transcript ? <Text style={[t.typography.body.sm, { color: fg }]}>“{voice.transcript}”</Text> : null}
      </View>
    );
  } else {
    body = (
      <View style={{ gap: spacer.sp8 }}>
        {text ? <Text style={[t.typography.body.md, { color: fg }]}>{text}</Text> : null}
        {!mine && voice ? (
          <Pressable
            role="button"
            aria-label={s.listenTo(voice.duration)}
            onPress={onListen}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp8 }}
          >
            <View
              style={{
                width: widthHeight.wh32,
                height: widthHeight.wh32,
                borderRadius: t.radius.full,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: t.color.surface.glass.fill,
                borderWidth: t.borderWidth.thin,
                borderColor: t.color.border.glass.edge,
              }}
            >
              <Icon name="play" size={widthHeight.wh16} />
            </View>
            <Text style={[t.typography.caption, { color: t.color.text.neutral.muted }]}>Listen · {voice.duration}</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={[
        shape,
        {
          alignSelf: mine ? 'flex-end' : 'flex-start',
          maxWidth: '84%',
          overflow: 'hidden',
          paddingHorizontal: spacer.sp16,
          paddingVertical: spacer.sp12,
          backgroundColor: mine ? undefined : t.color.surface.neutral.base,
        },
      ]}
    >
      {mine && <LinearGradient colors={brandGradient(t)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
      {body}
    </View>
  );
}
