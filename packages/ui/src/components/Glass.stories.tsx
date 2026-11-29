import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text, View, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { Button } from './Button';
import { Glass } from './Glass';
import { IconButton } from './IconButton';
import { TabBar, TabBarItem } from './TabBar';

const meta = {
  title: 'Components/Glass',
  component: Glass,
} satisfies Meta<typeof Glass>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Soft blurred phase-colour blobs, standing in for the aura. Glass only reads over colour. */
function Aura() {
  const t = useTheme();
  const { phase } = t.color;
  const blob = (left: number, top: number, size: number, color: string): ViewStyle => ({
    position: 'absolute',
    left,
    top,
    width: size,
    height: size,
    borderRadius: t.radius.full,
    backgroundColor: color,
    filter: 'blur(48px)',
  });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
      <View style={blob(40, 30, 240, phase.luteal.solid)} />
      <View style={blob(170, 150, 220, phase.menstrual.solid)} />
      <View style={blob(-30, 300, 260, phase.follicular.solid)} />
      <View style={blob(200, 360, 200, phase.ovulatory.solid)} />
    </View>
  );
}

function OnAura() {
  const t = useTheme();
  const { spacer, margin } = t.dimension;
  return (
    <View
      style={{
        width: t.dimension.container.width.screen,
        height: 560,
        overflow: 'hidden',
        borderRadius: t.radius.xl,
        backgroundColor: t.color.surface.neutral.muted,
      }}
    >
      <Aura />
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacer.sp8, padding: margin.screen }}>
        <IconButton glass icon="search" label="Search" />
        <IconButton glass icon="notifications" label="Notifications" />
      </View>
      <Glass style={{ marginHorizontal: margin.screen, marginTop: spacer.sp24, padding: spacer.sp20, borderRadius: t.radius.xl, gap: spacer.sp4 }}>
        <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>Today, 13 October</Text>
        <Text style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>Day 18</Text>
      </Glass>
      <View style={{ flexDirection: 'row', gap: spacer.sp12, padding: margin.screen }}>
        <Button variant="secondary" label="Log symptoms" />
        <Button label="Check in" />
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <TabBar style={{ backgroundColor: 'transparent' }}>
          <TabBarItem label="Today" icon="cycle" active />
          <TabBarItem label="Calendar" icon="trips" />
          <TabBarItem label="Insights" icon="saved" />
          <TabBarItem label="Profile" icon="profile" />
        </TabBar>
      </View>
    </View>
  );
}

export const OverAura: Story = { name: 'Over the aura', render: () => <OnAura /> };
