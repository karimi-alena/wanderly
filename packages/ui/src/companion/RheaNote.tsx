import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { Glass } from '../components/Glass';
import { RheaAvatar } from './RheaAvatar';

export type RheaNoteProps = {
  text: string;
  onPress?: () => void;
};

/** Rhea's line for the day, on glass. Tapping continues the conversation. */
export function RheaNote({ text, onPress }: RheaNoteProps) {
  const t = useTheme();
  const { spacer } = t.dimension;
  return (
    <Pressable role="button" aria-label={`Rhea says: ${text}`} onPress={onPress}>
      <Glass style={{ flexDirection: 'row', gap: spacer.sp12, padding: spacer.sp16, borderRadius: t.radius.lg }}>
        <RheaAvatar size="small" />
        <View style={{ flex: 1, gap: spacer.sp2 }}>
          <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext }]}>Rhea</Text>
          <Text style={[t.typography.body.md, { color: t.color.text.neutral.body }]}>{text}</Text>
        </View>
      </Glass>
    </Pressable>
  );
}
