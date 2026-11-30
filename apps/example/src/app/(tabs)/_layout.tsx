import { TabBar, TabBarItem, type IconName } from '@wanderly/ui';
import { Redirect } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { useProfile } from '../../profile';

const tabs: { name: string; href: '/' | '/rhea' | '/plan' | '/you'; label: string; icon: IconName }[] = [
  { name: 'index', href: '/', label: 'Today', icon: 'cycle' },
  { name: 'rhea', href: '/rhea', label: 'Rhea', icon: 'chat' },
  { name: 'plan', href: '/plan', label: 'Plan', icon: 'calendar' },
  { name: 'you', href: '/you', label: 'You', icon: 'profile' },
];

export default function TabsLayout() {
  const { onboarded } = useProfile();
  if (!onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs>
      {/* TabSlot defaults to flex-basis auto and would grow past the screen, pushing the bar off it. */}
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <TabBar>
          {tabs.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabBarItem label={tab.label} icon={tab.icon} />
            </TabTrigger>
          ))}
        </TabBar>
      </TabList>
    </Tabs>
  );
}
