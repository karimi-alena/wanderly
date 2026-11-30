import { TabBar, TabBarItem, type IconName } from '@wanderly/ui';
import { Redirect } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { useAuth } from '../../auth';
import { useI18n } from '../../i18n';
import { useProfile } from '../../profile';

const tabs: { name: 'today' | 'rhea' | 'plan' | 'you'; route: string; href: '/' | '/rhea' | '/plan' | '/you'; icon: IconName }[] = [
  { name: 'today', route: 'index', href: '/', icon: 'cycle' },
  { name: 'rhea', route: 'rhea', href: '/rhea', icon: 'chat' },
  { name: 'plan', route: 'plan', href: '/plan', icon: 'calendar' },
  { name: 'you', route: 'you', href: '/you', icon: 'profile' },
];

export default function TabsLayout() {
  const { onboarded } = useProfile();
  const { canEnter } = useAuth();
  const { s } = useI18n();
  if (!onboarded) return <Redirect href="/onboarding" />;
  // Logged out, or Face ID is on and this session isn't unlocked yet.
  if (!canEnter) return <Redirect href="/login" />;
  return (
    <Tabs>
      {/* TabSlot defaults to flex-basis auto and would grow past the screen, pushing the bar off it. */}
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <TabBar>
          {tabs.map((tab) => (
            <TabTrigger key={tab.route} name={tab.route} href={tab.href} asChild>
              <TabBarItem label={s.tabs[tab.name]} icon={tab.icon} />
            </TabTrigger>
          ))}
        </TabBar>
      </TabList>
    </Tabs>
  );
}
