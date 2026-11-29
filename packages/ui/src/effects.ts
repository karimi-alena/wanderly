import { useState } from 'react';
import { Platform, type NativeSyntheticEvent, type ViewStyle } from 'react-native';
import type { Theme } from './theme';

/** The four stops of the button gradient (Figma: button/color/primary/gradient). */
export function brandGradient(t: Theme, pressed = false): [string, string, string, string] {
  const g = pressed ? t.color.button.primary.gradientPressed : t.color.button.primary.gradient;
  return [g.stop1, g.stop2, g.stop3, g.stop4];
}

export type ElevationLevel = 'sm' | 'md' | 'lg';

/**
 * Drop shadow from the elevation tokens (Figma: elevation/shadow/*).
 * `up` casts the shadow above the element, for surfaces pinned to the bottom like the tab bar.
 */
export function shadow(t: Theme, level: ElevationLevel, direction: 'down' | 'up' = 'down'): ViewStyle {
  const s = t.elevation.shadow[level];
  const y = direction === 'up' ? -s.y : s.y;
  return { boxShadow: `0px ${y}px ${s.blur}px 0px ${s.color}` };
}

/**
 * Keyboard focus ring for pressable controls: brand focus-ring colour, thick border width,
 * drawn `border.focusRingOffset` outside the control. On the web it shows only for keyboard
 * focus (:focus-visible), not after a mouse click or tap.
 * Spread `focusProps` on the Pressable and add `ringStyle` to its style.
 */
export function useFocusRing(t: Theme, { inset = false }: { inset?: boolean } = {}) {
  const [visible, setVisible] = useState(false);

  const focusProps = {
    onFocus: (e: NativeSyntheticEvent<unknown>) => {
      if (Platform.OS !== 'web') return setVisible(true);
      const el = (e.nativeEvent as { target?: Element } | undefined)?.target ?? (e.target as unknown as Element);
      setVisible(typeof el?.matches === 'function' ? el.matches(':focus-visible') : true);
    },
    onBlur: () => setVisible(false),
  };

  const ringStyle: ViewStyle = {
    outlineStyle: 'solid',
    outlineColor: t.color.border.brand.focusRing,
    // Width 0 when hidden also removes the browser's default ring, so ours is the only one.
    outlineWidth: visible ? t.borderWidth.thick : 0,
    // Inset draws the ring just inside the edge, for rows inside a clipped list group.
    outlineOffset: inset ? -t.borderWidth.thick : t.border.focusRingOffset,
  };

  return { focusProps, ringStyle, focusVisible: visible };
}
