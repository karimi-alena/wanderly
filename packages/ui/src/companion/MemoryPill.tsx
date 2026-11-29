import { Text, View } from 'react-native';
import { useTheme } from '../theme';
import { Icon } from '../components/Icon';

/** Shown in the chat when Rhea saves something to remember, e.g. "Saved: Anna's wedding · 19 Dec". */
export function MemoryPill({ label }: { label: string }) {
  const t = useTheme();
  const { spacer, widthHeight } = t.dimension;
  const fg = t.color.phase.follicular.soft;
  return (
    <View
      role="status"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'center',
        gap: spacer.sp6,
        paddingHorizontal: spacer.sp12,
        paddingVertical: spacer.sp4,
        borderRadius: t.radius.full,
        backgroundColor: t.color.surface.brand.subtle,
      }}
    >
      <Icon name="check" color={fg} size={widthHeight.wh16} />
      <Text style={[t.typography.caption, { color: fg }]}>{label}</Text>
    </View>
  );
}
