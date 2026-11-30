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
  /** Larger type and spacing, for when the note is the centre of a screen. */
  prominent?: boolean;
  onPress?: () => void;
};

/** Rhea's line for the day, on glass. Tapping continues the conversation, or reply chips answer her question. */
export function RheaNote({ text, question, replies, prominent = false, onPress }: RheaNoteProps) {
  const t = useTheme();
  const { spacer } = t.dimension;
  const message = question ? `${text} ${question}` : text;
  const chips = replies && replies.length > 0 && (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacer.sp6, marginTop: prominent ? spacer.sp16 : spacer.sp12 }}>
      {replies.map((r) => (
        <Chip key={r.label} label={r.label} onPress={r.onPress} />
      ))}
    </View>
  );
  const name = <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>Rhea</Text>;

  // Prominent: avatar and name on top, so the text and reply chips get the full card width.
  const card = prominent ? (
    <Glass style={{ gap: spacer.sp12, padding: spacer.sp20, borderRadius: t.radius.xl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacer.sp8 }}>
        <RheaAvatar size="small" />
        {name}
      </View>
      <Text style={[t.typography.heading.sm, { color: t.color.text.neutral.body }]}>{message}</Text>
      {chips}
    </Glass>
  ) : (
    <Glass style={{ flexDirection: 'row', gap: spacer.sp12, padding: spacer.sp16, borderRadius: t.radius.lg }}>
      <RheaAvatar size="small" />
      <View style={{ flex: 1, gap: spacer.sp2 }}>
        {name}
        <Text style={[t.typography.body.md, { color: t.color.text.neutral.body }]}>{message}</Text>
        {chips}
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
