import { View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Phase } from '../cycle';
import { useTheme } from '../theme';

export type AuraProps = {
  phase: Phase;
  /** Height of the glow area; it spans the full width. */
  height?: number;
};

/**
 * Soft glow in the current phase colour, placed behind the top of a screen. Drawn with radial
 * gradients (no photos), so it changes colour with the cycle. Decorative only.
 */
export function Aura({ phase, height = 360 }: AuraProps) {
  const t = useTheme();
  const c = t.color.phase[phase];
  const glow = t.color.phase.follicular.solid;
  return (
    <View pointerEvents="none" aria-hidden style={{ position: 'absolute', top: 0, left: 0, right: 0, height }}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="aura-core" cx="50%" cy="42%" rx="55%" ry="50%">
            <Stop offset="0" stopColor={c.solid} stopOpacity={0.85} />
            <Stop offset="0.45" stopColor={c.solid} stopOpacity={0.35} />
            <Stop offset="1" stopColor={c.solid} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="aura-warm" cx="70%" cy="65%" rx="40%" ry="35%">
            <Stop offset="0" stopColor={glow} stopOpacity={0.35} />
            <Stop offset="1" stopColor={glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#aura-core)" />
        <Rect width="100%" height="100%" fill="url(#aura-warm)" />
      </Svg>
    </View>
  );
}
