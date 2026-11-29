import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Platform, View, type ViewProps, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

// Real Liquid Glass is an iOS 26+ system material; elsewhere we draw a frosted stand-in.
const nativeGlass = Platform.OS === 'ios' && isLiquidGlassAvailable();

export type GlassProps = ViewProps & {
  /** Lets iOS animate the glass when touched (for buttons). */
  interactive?: boolean;
};

/**
 * Liquid glass surface (Figma: effect style glass/regular). Uses the iOS system material where
 * available; on Android and the web it falls back to the glass fill token, a light edge and,
 * on the web, a backdrop blur. It only looks like glass over something: images, the aura, gradients.
 */
export function Glass({ style, interactive = false, children, ...rest }: GlassProps) {
  const t = useTheme();
  const edge: ViewStyle = { borderWidth: t.borderWidth.thin, borderColor: t.color.border.glass.edge };

  if (nativeGlass) {
    return (
      <GlassView glassEffectStyle="regular" colorScheme="dark" isInteractive={interactive} style={style} {...rest}>
        {children}
      </GlassView>
    );
  }
  const webBlur = Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px) saturate(160%)' } as ViewStyle) : null;
  return (
    <View style={[{ backgroundColor: t.color.surface.glass.fill }, edge, webBlur, style]} {...rest}>
      {children}
    </View>
  );
}
