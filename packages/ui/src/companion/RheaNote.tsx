import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { Glass } from '../components/Glass';
import { Chip } from './Chip';
import { RheaAvatar } from './RheaAvatar';

export type RheaNoteReply = { label: string; onPress: () => void };

export type RheaNoteProps = {
  text: string;
  /** A follow-up question after the text, e.g. "How are you feeling?". */
  question?: string;
  /** Tap-to-answer chips, like quick replies in the chat. */
  replies?: RheaNoteReply[];
  onPress?: () => void;
};

/** Rhea's line for the day, on glass. Tapping continues the conversation, or reply chips answer her question. */
export function RheaNote({ text, question, replies, onPress }: RheaNoteProps) {
  const t = useTheme();
  const { spacer } = t.dimension;
  const message = question ? `${text} ${question}` : text;
  const card = (
    <Glass style={{ flexDirection: 'row', gap: spacer.sp12, padding: spacer.sp16, borderRadius: t.radius.lg }}>
      <RheaAvatar size="small" />
      <View style={{ flex: 1, gap: spacer.sp2 }}>
        <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>Rhea</Text>
        <Text style={[t.typography.body.md, { color: t.color.text.neutral.body }]}>{message}</Text>
        {replies && replies.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacer.sp6, marginTop: spacer.sp12 }}>
            {replies.map((r) => (
              <Chip key={r.label} label={r.label} onPress={r.onPress} />
            ))}
          </View>
        )}
      </View>
    </Glass>
  );
  // With reply chips the chips are the actions; a pressable card around them would nest buttons.
  if (replies?.length || !onPress) return card;
  return (
    <Pressable role="button" aria-label={`Rhea says: ${message}`} onPress={onPress}>
      {card}
    </Pressable>
  );
}
