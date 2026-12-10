import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { Glass } from './Glass';
import { Icon, type IconName, type IconTone } from './Icon';
import { useFocusRing } from '../effects';

export type IconButtonProps = {
  icon: IconName;
  /** Spoken label; icon-only buttons need one. */
  label: string;
  onPress?: () => void;
  tone?: IconTone;
  /** Round frosted-glass button, for actions floating over content (top bar, image headers). */
  glass?: boolean;
};

export function IconButton({ icon, label, onPress, tone = 'body', glass = false }: IconButtonProps) {
  const t = useTheme();
  const size = t.dimension.container.touchTarget.min;
  const { focusProps, ringStyle } = useFocusRing(t);
  const button = (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      hitSlop={4}
      {...focusProps}
      style={({ pressed }) => ({
        ...ringStyle,
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: t.radius.full,
        backgroundColor: pressed ? t.color.surface.neutral.subtle : 'transparent',
      })}
    >
      <Icon name={icon} tone={tone} />
    </Pressable>
  );
  if (!glass) return button;
  // The glass sits behind the button, never inside it, so a blur view can't swallow the tap.
  return (
    <View style={{ width: size, height: size }}>
      <Glass pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: t.radius.full }]} />
      {button}
    </View>
  );
}
