import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import { levelIndex, useUiStrings } from '../locale';
import { brandGradient } from '../effects';
import { useTheme } from '../theme';

export type LevelMeterProps = {
  label: string;
  /** 0–1. */
  value: number;
};

/** Forecast meter: label, a word for the level and a thin gradient bar. */
export function LevelMeter({ label, value }: LevelMeterProps) {
  const t = useTheme();
  const s = useUiStrings();
  const v = Math.min(1, Math.max(0, value));
  return (
    <View
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-valuetext={s.levels[levelIndex(v)]}
      style={{ gap: t.dimension.spacer.sp6 }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>{label}</Text>
        <Text style={[t.typography.caption, { color: t.color.text.neutral.body }]}>{s.levels[levelIndex(v)]}</Text>
      </View>
      <View style={{ height: t.dimension.spacer.sp4, borderRadius: t.radius.full, backgroundColor: t.color.surface.neutral.dim, overflow: 'hidden' }}>
        <LinearGradient colors={brandGradient(t)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${v * 100}%`, height: '100%' }} />
      </View>
    </View>
  );
}
