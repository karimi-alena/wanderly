import { Text, View } from 'react-native';
import { phaseNames, type Phase } from '../cycle';
import { useTheme } from '../theme';

export type PhaseTagProps = {
  phase: Phase;
  /** Defaults to the phase name, e.g. "Luteal". */
  label?: string;
};

/** Phase chip: the phase tint, soft phase-coloured text and a small glowing dot. */
export function PhaseTag({ phase, label }: PhaseTagProps) {
  const t = useTheme();
  const c = t.color.phase[phase];
  const { spacer } = t.dimension;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: spacer.sp6,
        paddingHorizontal: spacer.sp12,
        paddingVertical: spacer.sp4,
        borderRadius: t.radius.full,
        backgroundColor: c.tint,
      }}
    >
      <View
        style={{
          width: t.dimension.spacer.sp8,
          height: t.dimension.spacer.sp8,
          borderRadius: t.radius.full,
          backgroundColor: c.soft,
          boxShadow: `0px 0px 8px 2px ${c.solid}`,
        }}
      />
      <Text style={[t.typography.label.md, { color: c.soft }]}>{label ?? phaseNames[phase]}</Text>
    </View>
  );
}
