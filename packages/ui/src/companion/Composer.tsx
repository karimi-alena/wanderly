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
};

/** Chat input: a solid dark pill with a hairline. The round button is the mic while empty and becomes Send once you type. */
export function Composer({
  value,
  onChangeText,
  onSend,
  onMicPressIn,
  onMicPressOut,
  recording = false,
  placeholder,
}: ComposerProps) {
  const t = useTheme();
  const s = useUiStrings();
  const { spacer, container } = t.dimension;
  const size = container.touchTarget.comfortable;
  const hasText = value.trim().length > 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp8 }}>
      <View
        style={{
          flex: 1,
          minHeight: size,
          borderRadius: t.radius.full,
          justifyContent: 'center',
          paddingHorizontal: spacer.sp16,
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
            fontFamily: t.typography.body.md.fontFamily,
            fontSize: t.typography.body.md.fontSize,
            color: t.color.text.neutral.body,
            paddingVertical: spacer.sp8,
            outlineStyle: 'solid',
            outlineWidth: 0,
          }}
        />
      </View>
      <Pressable
        role="button"
        aria-label={hasText ? s.send : s.holdToRecord}
        // A press handler is needed for press-in/out to fire on every platform; recording uses those.
        onPress={hasText ? onSend : () => undefined}
        onPressIn={hasText ? undefined : onMicPressIn}
        onPressOut={hasText ? undefined : onMicPressOut}
        style={({ pressed }) => ({ transform: [{ scale: pressed || recording ? 1.08 : 1 }] })}
      >
        <LinearGradient
          colors={brandGradient(t, recording)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: size, height: size, borderRadius: t.radius.full, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name={hasText ? 'send' : 'mic'} color={t.color.button.primary.content} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}
