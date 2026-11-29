import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { Icon } from '../components/Icon';

export type EventCardProps = {
  /** Small line above the title, e.g. "Coming up · Fri 19 Dec · Day 24". */
  meta: string;
  title: string;
  /** Rhea's short plan for it. */
  plan?: string;
  onPress?: () => void;
};

/** An important event with Rhea's plan for it. */
export function EventCard({ meta, title, plan, onPress }: EventCardProps) {
  const t = useTheme();
  const { spacer, container } = t.dimension;
  return (
    <Pressable
      role="button"
      aria-label={`${title}. ${meta}`}
      onPress={onPress}
      style={({ pressed }) => ({
        gap: spacer.sp4,
        padding: container.paddingGap.cardMd,
        borderRadius: t.radius.lg,
        backgroundColor: pressed ? t.color.surface.neutral.subtle : t.color.surface.neutral.base,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>{meta}</Text>
        <Icon name="chevron-right" tone="muted" size={t.dimension.widthHeight.wh16} />
      </View>
      <Text style={[t.typography.heading.sm, { color: t.color.text.neutral.body }]}>{title}</Text>
      {plan ? <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>{plan}</Text> : null}
    </Pressable>
  );
}
