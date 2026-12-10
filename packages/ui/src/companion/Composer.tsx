import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, TextInput, View } from 'react-native';
import { brandGradient } from '../effects';
import { useUiStrings } from '../locale';
import { useTheme } from '../theme';
import { Icon } from '../components/Icon';

export type ComposerProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  /** Hold the mic to record a voice message. */
  onMicPressIn?: () => void;
  onMicPressOut?: () => void;
  recording?: boolean;
  placeholder?: string;
  /**
   * Opens hands-free speaking mode. When set, the mic moves inside the field (hold to record) and
   * the round button opens speaking mode while the field is empty, and sends once you type.
   */
  onSpeak?: () => void;
  /** Spoken label for the speaking-mode button. */
  speakLabel?: string;
};

/**
 * Chat input: a solid dark pill with a hairline. The round button is the mic while empty and becomes
 * Send once you type. With `onSpeak`, the mic sits inside the field and the round button opens
 * speaking mode instead.
 */
export function Composer({
  value,
  onChangeText,
  onSend,
  onMicPressIn,
  onMicPressOut,
  recording = false,
  placeholder,
  onSpeak,
  speakLabel,
}: ComposerProps) {
  const t = useTheme();
  const s = useUiStrings();
  const { spacer, container } = t.dimension;
  const size = container.touchTarget.comfortable;
  const hasText = value.trim().length > 0;
  const micInField = !!onSpeak;
  const mic = { onPress: () => undefined, onPressIn: onMicPressIn, onPressOut: onMicPressOut };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp8 }}>
      <View
        style={{
          flex: 1,
          minHeight: size,
          borderRadius: t.radius.full,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: spacer.sp16,
          paddingRight: micInField ? spacer.sp4 : spacer.sp16,
          borderWidth: t.borderWidth.thin,
          borderColor: t.color.border.neutral.base,
          backgroundColor: t.color.surface.neutral.base,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSend}
          placeholder={recording ? s.listening : (placeholder ?? s.messageRhea)}
          placeholderTextColor={recording ? t.color.text.brand.active : t.color.text.neutral.muted}
          aria-label={s.messageRhea}
          returnKeyType="send"
          style={{
            flex: 1,
            fontFamily: t.typography.body.md.fontFamily,
            fontSize: t.typography.body.md.fontSize,
            color: t.color.text.neutral.body,
            paddingVertical: spacer.sp8,
            outlineStyle: 'solid',
            outlineWidth: 0,
          }}
        />
        {micInField && !hasText && (
          <Pressable
            role="button"
            aria-label={s.holdToRecord}
            // A press handler is needed for press-in/out to fire on every platform; recording uses those.
            {...mic}
            hitSlop={spacer.sp4}
            style={({ pressed }) => ({
              width: container.touchTarget.min,
              height: container.touchTarget.min,
              borderRadius: t.radius.full,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: pressed || recording ? t.color.surface.neutral.subtle : 'transparent',
              transform: [{ scale: recording ? 1.12 : 1 }],
            })}
          >
            <Icon name="mic" color={recording ? t.color.text.brand.active : t.color.text.neutral.subtext} />
          </Pressable>
        )}
      </View>
      <Pressable
        role="button"
        aria-label={hasText ? s.send : micInField ? (speakLabel ?? s.messageRhea) : s.holdToRecord}
        // A press handler is needed for press-in/out to fire on every platform; recording uses those.
        onPress={hasText ? onSend : micInField ? onSpeak : () => undefined}
        onPressIn={hasText || micInField ? undefined : onMicPressIn}
        onPressOut={hasText || micInField ? undefined : onMicPressOut}
        style={({ pressed }) => ({ transform: [{ scale: pressed || (recording && !micInField) ? 1.08 : 1 }] })}
      >
        <LinearGradient
          colors={brandGradient(t, recording && !micInField)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: size, height: size, borderRadius: t.radius.full, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name={hasText ? 'send' : micInField ? 'waveform' : 'mic'} color={t.color.button.primary.content} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}
