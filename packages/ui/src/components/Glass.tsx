import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

// Real Liquid Glass is an iOS 26+ system material; elsewhere we build a convincing stand-in.
const nativeGlass = Platform.OS === 'ios' && isLiquidGlassAvailable();

export type GlassProps = ViewProps & {
  /** Lets iOS animate the glass when touched (for buttons). */
  interactive?: boolean;
};

/**
 * Liquid glass surface (Figma: effect style glass/regular).
 *
 * - iOS 26+: the system material (refraction, specular light, motion) via expo-glass-effect.
 * - Elsewhere, layered to read as a thick piece of glass:
 *   1. backdrop blur + saturation (web) over a faint glass fill,
 *   2. a sheen: light at the top fading out towards the middle,
 *   3. a rim light: bright inner edge at the top, a soft shade at the bottom,
 *   4. a hairline edge and a soft drop shadow.
 *
 * Glass needs something colourful behind it (aura, photo, gradient); on a flat background it
 * reads as a frosted edge only.
 */
export function Glass({ style, interactive = false, children, ...rest }: GlassProps) {
  const t = useTheme();
  const { fill } = t.color.surface.glass;
  const { edge } = t.color.border.glass;
  const shade = t.elevation.shadow.sm.color;

  if (nativeGlass) {
    return (
      <GlassView glassEffectStyle="regular" colorScheme="dark" isInteractive={interactive} style={style} {...rest}>
        {children}
      </GlassView>
    );
  }

  const radius = (StyleSheet.flatten(style)?.borderRadius as number | undefined) ?? 0;
  const surface: ViewStyle = {
    overflow: 'hidden',
    backgroundColor: fill,
    borderWidth: t.borderWidth.thin,
    borderColor: t.color.border.neutral.base,
    // Rim light on top, shade at the bottom, then the drop shadow under the glass.
    boxShadow: [
      `inset 0px 1px 0px 0px ${edge}`,
      `inset 0px -1px 1px 0px ${shade}`,
      `0px ${t.elevation.shadow.md.y}px ${t.elevation.shadow.md.blur * 3}px 0px ${t.elevation.shadow.md.color}`,
    ].join(', '),
  };
  const webBlur = Platform.OS === 'web' ? ({ backdropFilter: 'blur(24px) saturate(180%) brightness(1.08)' } as ViewStyle) : null;

  return (
    <View style={[surface, webBlur, style]} {...rest}>
      <LinearGradient
        pointerEvents="none"
        colors={[edge, fill, 'transparent']}
        locations={[0, 0.45, 1]}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      {children}
    </View>
  );
}
