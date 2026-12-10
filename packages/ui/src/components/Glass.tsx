import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export type GlassProps = ViewProps & {
  /** Kept for buttons; the frosted glass looks the same pressed or not. */
  interactive?: boolean;
  /** Blur what's behind. Off for small controls, where a native blur view can swallow taps. */
  blur?: boolean;
};

/**
 * Frosted, tinted glass (Figma: effect style glass/regular). The same look on every platform,
 * instead of the iOS system material:
 *   1. a strong blur of whatever is behind, so the glass takes on its colours,
 *   2. a faint dark fill to keep text readable,
 *   3. a sheen: light at the top fading out by the middle,
 *   4. frost: a soft light band rising from the bottom edge,
 *   5. a thin highlight along the top edge and a soft drop shadow. No hard border.
 *
 * Glass needs something colourful behind it (aura, photo, gradient); on a flat background it
 * reads as a soft frosted panel.
 */
export function Glass({ style, interactive: _interactive, blur = true, children, ...rest }: GlassProps) {
  const t = useTheme();
  const { fill, sheen, frost } = t.color.surface.glass;
  const { edge } = t.color.border.glass;

  const radius = (StyleSheet.flatten(style)?.borderRadius as number | undefined) ?? 0;
  const rounded = { borderRadius: radius };
  const surface: ViewStyle = {
    overflow: 'hidden',
    boxShadow: [
      `inset 0px 1px 0px 0px ${edge}`,
      `0px ${t.elevation.shadow.md.y}px ${t.elevation.shadow.md.blur * 3}px 0px ${t.elevation.shadow.md.color}`,
    ].join(', '),
  };
  // The web preview blurs with CSS; phones use a native blur view.
  const webBlur = blur && Platform.OS === 'web' ? ({ backdropFilter: 'blur(28px) saturate(170%)' } as ViewStyle) : null;

  return (
    <View style={[surface, webBlur, style]} {...rest}>
      {blur && Platform.OS !== 'web' && (
        <BlurView
          pointerEvents="none"
          intensity={40}
          tint="dark"
          blurMethod="dimezisBlurView"
          style={[StyleSheet.absoluteFill, rounded]}
        />
      )}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, rounded, { backgroundColor: fill }]} />
      <LinearGradient
        pointerEvents="none"
        colors={[sheen, 'transparent', 'transparent', frost]}
        locations={[0, 0.5, 0.6, 1]}
        style={[StyleSheet.absoluteFill, rounded]}
      />
      {children}
    </View>
  );
}
