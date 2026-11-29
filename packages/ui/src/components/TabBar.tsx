import { Pressable, Text, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shadow, useFocusRing } from '../effects';
import { useTheme } from '../theme';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';

export type TabBarProps = ViewProps;

/**
 * Bottom tab bar: a floating liquid-glass pill inset from the screen edges. Put <TabBarItem>s
 * inside. Works on its own, or as `<TabList asChild><TabBar>…</TabBar></TabList>` with expo-router/ui.
 */
export function TabBar({ style, children, ...rest }: TabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { spacer, margin } = t.dimension;
  return (
    <View
      {...rest}
      style={[
        {
          paddingHorizontal: margin.screen,
          paddingTop: spacer.sp8,
          // Device home-indicator inset on phones; a small gap where there is none (web).
          paddingBottom: Math.max(insets.bottom, spacer.sp8),
          backgroundColor: t.color.surface.neutral.muted,
        },
        style,
      ]}
    >
      <Glass
        role="tablist"
        // flexGrow: the router's TabList may lay the outer view out as a row; the pill still fills it.
        style={{ flexGrow: 1, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'flex-start', padding: spacer.sp4, borderRadius: t.radius.full, ...shadow(t, 'md') }}
      >
        {children}
      </Glass>
    </View>
  );
}

export type TabBarItemProps = {
  label: string;
  icon: IconName;
  active?: boolean;
  /** Set by expo-router's <TabTrigger asChild>. */
  isFocused?: boolean;
  onPress?: () => void;
};

export function TabBarItem({ label, icon, active, isFocused, onPress }: TabBarItemProps) {
  const t = useTheme();
  const { spacer, container } = t.dimension;
  const selected = active ?? isFocused ?? false;
  const { focusProps, ringStyle } = useFocusRing(t);
  return (
    <Pressable
      role="tab"
      aria-label={label}
      aria-selected={selected}
      onPress={onPress}
      {...focusProps}
      style={{
        ...ringStyle,
        borderRadius: t.radius.full,
        flex: 1,
        alignItems: 'center',
        gap: spacer.sp2,
        minHeight: container.touchTarget.comfortable,
        paddingTop: spacer.sp6,
        paddingBottom: spacer.sp4,
      }}
    >
      <Icon name={icon} tone={selected ? 'brand' : 'muted'} />
      <Text style={[t.typography.caption, { color: selected ? t.color.text.brand.active : t.color.text.neutral.muted }]}>
        {label}
      </Text>
    </Pressable>
  );
}
