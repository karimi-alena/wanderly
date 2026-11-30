import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { IconButton } from '../components/IconButton';

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Label for the close button and the dimmed backdrop. */
  closeLabel?: string;
  children: ReactNode;
};

/**
 * A panel that slides up from the bottom over a dimmed screen. Tap the backdrop or the close
 * button to dismiss; it rises above the keyboard so forms stay visible.
 */
export function BottomSheet({ open, onClose, title, closeLabel = 'Close', children }: BottomSheetProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { spacer, margin } = t.dimension;
  const progress = useRef(new Animated.Value(0)).current;
  // Stays mounted while it slides out.
  const [visible, setVisible] = useState(open);
  useEffect(() => {
    if (open) setVisible(true);
    Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: open ? 280 : 200,
      easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => finished && !open && setVisible(false));
  }, [open, progress]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: progress }}>
          <Pressable
            role="button"
            aria-label={closeLabel}
            onPress={onClose}
            style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted, opacity: 0.7 }}
          />
        </Animated.View>
        <Animated.View
          role="dialog"
          aria-label={title}
          style={{
            transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }],
            backgroundColor: t.color.surface.neutral.base,
            borderTopLeftRadius: t.radius.xl,
            borderTopRightRadius: t.radius.xl,
            borderWidth: t.borderWidth.thin,
            borderBottomWidth: 0,
            borderColor: t.color.border.neutral.base,
            paddingHorizontal: margin.screen,
            paddingTop: spacer.sp8,
            paddingBottom: Math.max(insets.bottom, spacer.sp16) + spacer.sp8,
            gap: spacer.sp16,
          }}
        >
          <View style={{ alignSelf: 'center', width: spacer.sp40, height: spacer.sp4, borderRadius: t.radius.full, backgroundColor: t.color.surface.neutral.dim }} />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text role="heading" style={[t.typography.heading.md, { flex: 1, color: t.color.text.neutral.body }]}>
              {title}
            </Text>
            <IconButton icon="close" label={closeLabel} onPress={onClose} />
          </View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
