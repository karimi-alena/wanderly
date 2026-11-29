import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useFocusRing } from '../effects';
import { useTheme, type Theme } from '../theme';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'small' | 'medium' | 'large';
export const buttonVariants: ButtonVariant[] = ['primary', 'secondary', 'ghost'];
export const buttonSizes: ButtonSize[] = ['small', 'medium', 'large'];

function sizeTokens(t: Theme, size: ButtonSize) {
  const { spacer, widthHeight, container } = t.dimension;
  switch (size) {
    case 'small':
      return { px: spacer.sp12, py: spacer.sp4, minHeight: widthHeight.wh32, text: t.typography.button.sm };
    case 'medium':
      return {
        px: container.paddingGap.buttonX,
        py: container.paddingGap.buttonY,
        minHeight: container.touchTarget.min,
        text: t.typography.button.md,
      };
    case 'large':
      return { px: spacer.sp24, py: spacer.sp12, minHeight: container.touchTarget.large, text: t.typography.button.md };
  }
}

// Primary: the button gradient (darker while pressed) with white text.
// Secondary: liquid glass. Ghost: text only. Disabled is flat and neutral for every variant.
function variantTokens(t: Theme, variant: ButtonVariant, disabled: boolean, pressed: boolean) {
  const { surface, text, border, button } = t.color;
  const fg = disabled ? text.neutral.disabled : variant === 'primary' ? button.primary.content : button.secondary.content;
  if (disabled) {
    return {
      fg,
      bg: variant === 'primary' ? surface.neutral.dim : 'transparent',
      border: variant === 'secondary' ? border.neutral.base : undefined,
    };
  }
  if (variant === 'primary') {
    const g = pressed ? button.primary.gradientPressed : button.primary.gradient;
    return { fg, gradient: [g.stop1, g.stop2, g.stop3, g.stop4] as const };
  }
  if (variant === 'secondary') return { fg, glass: true, pressedBg: pressed ? button.secondary.backgroundPressed : undefined };
  return { fg, bg: pressed ? button.secondary.backgroundPressed : 'transparent' };
}

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  /** Leading icon. */
  icon?: IconName;
  /** Stretch to the width of the parent instead of hugging the label. */
  fullWidth?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  icon,
  fullWidth = false,
}: ButtonProps) {
  const t = useTheme();
  const s = sizeTokens(t, size);
  const { focusProps, ringStyle } = useFocusRing(t);
  return (
    <Pressable
      role="button"
      aria-disabled={disabled}
      aria-label={label}
      disabled={disabled}
      onPress={onPress}
      {...focusProps}
      style={({ pressed }) => {
        const v = variantTokens(t, variant, disabled, pressed);
        return {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          gap: t.dimension.spacer.sp8,
          minHeight: s.minHeight,
          paddingHorizontal: s.px,
          paddingVertical: s.py,
          borderRadius: t.radius.full,
          overflow: 'hidden',
          backgroundColor: v.bg,
          borderWidth: v.border ? t.borderWidth.thin : 0,
          borderColor: v.border,
          ...ringStyle,
        };
      }}
    >
      {({ pressed }) => {
        const v = variantTokens(t, variant, disabled, pressed);
        return (
          <>
            {v.gradient && (
              <LinearGradient colors={v.gradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
            )}
            {v.glass && (
              <Glass
                interactive
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, { borderRadius: t.radius.full }, v.pressedBg ? { backgroundColor: v.pressedBg } : null]}
              />
            )}
            {icon && <Icon name={icon} color={v.fg} />}
            <Text style={[s.text, { color: v.fg }]}>{label}</Text>
          </>
        );
      }}
    </Pressable>
  );
}
