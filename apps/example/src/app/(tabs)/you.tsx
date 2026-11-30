import { Button, MenuItem, useTheme } from '@wanderly/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ListGroup } from '../../components/layout';
import { useChat } from '../../chat';
import { formatShort, useProfile } from '../../profile';
import { eraseAll } from '../../storage';

/** First version of You: what Rhea remembers and your cycle basics. Editing comes next. */
export default function YouScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useProfile();
  const { name, cycle, events, memories } = profile;
  const chat = useChat();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const { spacer, margin } = t.dimension;
  const section = (title: string) => (
    <Text style={[t.typography.label.md, { color: t.color.text.neutral.subtext, marginTop: spacer.sp8 }]}>{title}</Text>
  );
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted }}
      contentContainerStyle={{ paddingTop: insets.top + spacer.sp12, paddingHorizontal: margin.screen, paddingBottom: spacer.sp24, gap: spacer.sp12 }}
    >
      <Text role="heading" style={[t.typography.display.md, { color: t.color.text.neutral.body }]}>{name}</Text>
      {section('Things Rhea remembers')}
      <ListGroup>
        {events.map((e) => (
          <MenuItem key={e.id} icon="calendar" label={`${e.title} · ${formatShort(e.date)}`} />
        ))}
        {memories.map((m) => (
          <MenuItem key={m.id} icon="saved" label={m.label} />
        ))}
      </ListGroup>
      {section('Your cycle')}
      <ListGroup>
        <MenuItem icon="cycle" label="Last period" trailing={formatShort(cycle.lastPeriodStart)} />
        <MenuItem icon="cycle" label="Cycle length" trailing={`${cycle.cycleLength} days`} />
        <MenuItem icon="cycle" label="Period length" trailing={`${cycle.periodLength} days`} />
        <MenuItem icon="info" label="About your phases" onPress={() => router.push('/phases')} />
      </ListGroup>
      {section('Privacy')}
      <View style={{ gap: spacer.sp4 }}>
        <Text style={[t.typography.body.sm, { color: t.color.text.neutral.subtext }]}>
          Your data stays on this phone. When you chat, your messages and today's cycle context are sent to
          Rhea's AI to write the reply, and are not stored there. Rhea's forecast is an estimate, not
          contraception or medical advice.
        </Text>
      </View>
      {/* Two taps, because deleting can't be undone. */}
      <Button
        variant="secondary"
        fullWidth
        label={confirming ? 'Tap again to delete everything' : deleted ? 'Deleted' : 'Delete my data'}
        onPress={async () => {
          if (!confirming) {
            setConfirming(true);
            setDeleted(false);
            return;
          }
          await eraseAll();
          profile.reset();
          chat.clear();
          setConfirming(false);
          setDeleted(true);
        }}
      />
      {confirming && (
        <Text style={[t.typography.body.sm, { color: t.color.text.feedback.error }]}>
          This removes your chat, memories and cycle details from this phone. It can't be undone.
        </Text>
      )}
    </ScrollView>
  );
}
