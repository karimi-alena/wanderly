import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { phases } from '../cycle';
import { useTheme } from '../theme';
import { ChatBubble } from './ChatBubble';
import { Chip } from './Chip';
import { Composer } from './Composer';
import { EventCard } from './EventCard';
import { LevelMeter } from './LevelMeter';
import { MemoryPill } from './MemoryPill';
import { PhaseTag } from './PhaseTag';
import { RheaNote } from './RheaNote';

const meta = { title: 'Companion/Overview', component: PhaseTag, args: { phase: 'luteal' } } satisfies Meta<typeof PhaseTag>;
export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <View style={{ gap: t.dimension.spacer.sp16, maxWidth: t.dimension.container.width.content }}>{children}</View>;
}

export const PhaseTags: Story = {
  render: () => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {phases.map((p) => (
        <PhaseTag key={p} phase={p} />
      ))}
    </View>
  ),
};

function Feelings() {
  const [picked, setPicked] = useState('Glowing');
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {[['🥹', 'Teary'], ['😴', 'Drained'], ['🫶', 'Soft'], ['😌', 'Calm'], ['✨', 'Glowing'], ['🔥', 'Warrior']].map(([e, l]) => (
        <Chip key={l} leading={e} label={l} selected={picked === l} onPress={() => setPicked(l)} />
      ))}
    </View>
  );
}
export const FeelingChips: Story = { name: 'Feeling chips', render: () => <Feelings /> };

export const TodayCards: Story = {
  name: 'Today cards',
  render: () => (
    <Stack>
      <RheaNote text="Softer days are starting. Keep tonight cosy, and it's fine to skip that extra meeting." />
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <View style={{ flex: 1, gap: 12 }}>
          <LevelMeter label="Energy" value={0.55} />
          <LevelMeter label="Social" value={0.35} />
        </View>
        <View style={{ flex: 1, gap: 12 }}>
          <LevelMeter label="Confidence" value={0.65} />
          <LevelMeter label="Focus" value={0.85} />
        </View>
      </View>
      <EventCard meta="Coming up · Fri 19 Dec · Day 24" title="Anna's wedding" plan="Low-energy day. Keep the day before free, get your outfit ready early, leave by 11 pm." />
    </Stack>
  ),
};

function Chat() {
  const [draft, setDraft] = useState('');
  return (
    <Stack>
      <ChatBubble from="me" text="I feel like crying for no reason today" />
      <ChatBubble from="rhea" text="Day 18, love. Your energy is starting to dip, so tears are allowed. Want a soft evening plan?" voice={{ duration: '0:09' }} />
      <ChatBubble from="me" voice={{ duration: '0:12', transcript: "Also, Anna's wedding is on the 19th and I'm already nervous" }} />
      <MemoryPill label="Saved: Anna's wedding · 19 Dec" />
      <Composer value={draft} onChangeText={setDraft} onSend={() => setDraft('')} />
    </Stack>
  );
}
export const ChatPieces: Story = { name: 'Chat', render: () => <Chat /> };
