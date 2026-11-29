import { Pressable, StyleSheet } from 'react-native';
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
  /** Round liquid-glass button, for actions floating over content (top bar, image headers). */
  glass?: boolean;
};

export function IconButton({ icon, label, onPress, tone = 'body', glass = false }: IconButtonProps) {
  const t = useTheme();
  const size = t.dimension.container.touchTarget.min;
  const { focusProps, ringStyle } = useFocusRing(t);
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      {...focusProps}
      style={({ pressed }) => ({
        ...ringStyle,
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: t.radius.full,
        overflow: 'hidden',
        backgroundColor: pressed ? t.color.surface.neutral.subtle : 'transparent',
      })}
    >
      {glass && <Glass interactive pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: t.radius.full }]} />}
      <Icon name={icon} tone={tone} />
    </Pressable>
  );
}
