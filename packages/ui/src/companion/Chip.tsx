import { Pressable, StyleSheet, Text } from 'react-native';
import { useFocusRing } from '../effects';
import { useTheme } from '../theme';
import { Glass } from '../components/Glass';

export type ChipProps = {
  label: string;
  /** Emoji or short symbol before the label, e.g. "🔥". */
  leading?: string;
  selected?: boolean;
  onPress?: () => void;
};

/** Glass chip for feelings and quick replies. Selected chips turn light so the choice is obvious. */
export function Chip({ label, leading, selected = false, onPress }: ChipProps) {
  const t = useTheme();
  const { spacer } = t.dimension;
  const { focusProps, ringStyle } = useFocusRing(t);
  const fg = selected ? t.color.text.neutral.inverse : t.color.text.neutral.body;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-pressed={selected}
      onPress={onPress}
      {...focusProps}
      style={({ pressed }) => ({
        ...ringStyle,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacer.sp6,
        paddingHorizontal: spacer.sp12 + spacer.sp2,
        paddingVertical: spacer.sp8,
        borderRadius: t.radius.full,
        overflow: 'hidden',
        opacity: pressed ? 0.8 : 1,
        backgroundColor: selected ? t.color.surface.neutral.inverse : 'transparent',
      })}
    >
      {!selected && <Glass interactive pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: t.radius.full }]} />}
      {leading ? <Text style={t.typography.body.sm}>{leading}</Text> : null}
      <Text style={[t.typography.body.sm, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}
