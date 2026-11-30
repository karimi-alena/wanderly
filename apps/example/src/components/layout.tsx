// Small layout helpers shared by the example screens. All spacing comes from the theme.
import { IconButton, Tag, useTheme, type TagVariant } from '@wanderly/ui';
import type { ReactNode } from 'react';
import { Switch, Text, View } from 'react-native';

export const topBarActions = [
  { icon: 'search' as const, label: 'Search' },
  { icon: 'notifications' as const, label: 'Notifications' },
];

export function TagRow({ tags }: { tags: { label: string; variant?: TagVariant }[] }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.dimension.spacer.sp8 }}>
      {tags.map((tag) => (
        <Tag key={tag.label} label={tag.label} variant={tag.variant ?? 'neutral'} />
      ))}
    </View>
  );
}

/** Bordered group for MenuItem lists. */
export function ListGroup({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <View
      style={{
        paddingVertical: t.dimension.spacer.sp4,
        borderRadius: t.radius.lg,
        borderWidth: t.borderWidth.thin,
        borderColor: t.color.border.neutral.base,
        backgroundColor: t.color.surface.neutral.base,
        overflow: 'hidden',
      }}
    >
      {children}
    </View>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.dimension.spacer.sp8 }}>
      <Text role="heading" style={[t.typography.heading.md, { flex: 1, color: t.color.text.neutral.body }]}>
        {title}
      </Text>
      {action}
    </View>
  );
}

export function Note({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>{children}</Text>;
}

/** Top of a pushed screen: a glass back button and the title. */
export function ScreenHeader({ title, backLabel, onBack }: { title: string; backLabel: string; onBack: () => void }) {
  const t = useTheme();
  const { spacer } = t.dimension;
  return (
    <View style={{ gap: spacer.sp16 }}>
      <View style={{ flexDirection: 'row' }}>
        <IconButton glass icon="chevron-left" label={backLabel} onPress={onBack} />
      </View>
      <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>
        {title}
      </Text>
    </View>
  );
}

/** A row with a label, a hint and an on/off switch, sized like MenuItem. */
export function SwitchRow({
  label,
  hint,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (on: boolean) => void;
  disabled?: boolean;
}) {
  const t = useTheme();
  const { spacer, margin } = t.dimension;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacer.sp12,
        paddingHorizontal: margin.screen,
        paddingVertical: spacer.sp12,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <View style={{ flex: 1, gap: spacer.sp2 }}>
        <Text style={[t.typography.body.md, { color: t.color.text.neutral.body }]}>{label}</Text>
        {hint && <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>{hint}</Text>}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ false: t.color.surface.neutral.dim, true: t.color.button.primary.background }}
        thumbColor={t.color.text.neutral.body}
        ios_backgroundColor={t.color.surface.neutral.dim}
      />
    </View>
  );
}

/** Red helper line under a form. */
export function FormError({ children }: { children: string | null }) {
  const t = useTheme();
  if (!children) return null;
  return (
    <Text role="alert" style={[t.typography.body.sm, { color: t.color.text.feedback.error }]}>
      {children}
    </Text>
  );
}

/** Small grey caption, e.g. under a section. */
export function Caption({ children, center = false }: { children: string; center?: boolean }) {
  const t = useTheme();
  return <Text style={[t.typography.caption, { color: t.color.text.neutral.muted, textAlign: center ? 'center' : 'left' }]}>{children}</Text>;
}
