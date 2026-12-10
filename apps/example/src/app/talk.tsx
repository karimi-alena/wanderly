// Speaking mode (direction B): Rhea's avatar with rings that ripple as she talks and follow your
// voice while she listens. Hands-free; mute and end at the bottom. The chat keeps every turn as text.
import { brandGradient, cycleDay, Icon, phaseFor, useTheme } from '@wanderly/ui';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../i18n';
import { useProfile } from '../profile';
import { useSpeakingMode, type SpeakingState } from '../speaking';

const native = Platform.OS !== 'web';
const AVATAR = 120;
const RINGS = 3;
const RIPPLE_MS = 2400;

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

/** Rings rippling out from the avatar, each a third of a cycle behind the last. */
function Rings({ state, level, color }: { state: SpeakingState; level: number; color: string }) {
  const still = useReduceMotion();
  const progress = useRef([...Array(RINGS)].map(() => new Animated.Value(0))).current;
  const strength = useRef(new Animated.Value(0)).current;
  const active = state === 'speaking' || state === 'listening';

  useEffect(() => {
    if (still || !active) return;
    const loops = progress.map((p, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay((RIPPLE_MS / RINGS) * i),
          Animated.timing(p, { toValue: 1, duration: RIPPLE_MS, easing: Easing.out(Easing.quad), useNativeDriver: native }),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => {
      loops.forEach((l) => l.stop());
      progress.forEach((p) => p.setValue(0));
    };
  }, [active, still, progress]);

  // Full while Rhea speaks; while listening, as strong as your voice.
  useEffect(() => {
    const target = state === 'speaking' ? 1 : state === 'listening' ? 0.25 + 0.75 * level : 0;
    Animated.timing(strength, { toValue: target, duration: 120, useNativeDriver: native }).start();
  }, [state, level, strength]);

  if (still) return null;
  return (
    <>
      {progress.map((p, i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: AVATAR,
            height: AVATAR,
            borderRadius: AVATAR / 2,
            borderWidth: 2,
            borderColor: color,
            opacity: Animated.multiply(strength, p.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] })),
            transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, 2.1] }) }],
          }}
        />
      ))}
    </>
  );
}

export default function TalkScreen() {
  console.warn('[speaking] screen rendered');
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { s } = useI18n();
  const { cycle } = useProfile();
  const { state, level, heard, note, manual, toggleMute, tap } = useSpeakingMode();
  const { spacer, margin, widthHeight } = t.dimension;
  const day = cycleDay(new Date(), cycle);
  const phase = phaseFor(day, cycle);

  // Breathes while Rhea thinks; grows a little with your voice while she listens.
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (state === 'thinking') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.06, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
          Animated.timing(scale, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }
    Animated.spring(scale, { toValue: state === 'listening' ? 1 + level * 0.1 : 1, useNativeDriver: native, speed: 40 }).start();
  }, [state, level, scale]);

  const status =
    state === 'listening' && manual ? s.speaking.listeningTap : s.speaking[state];
  const muted = state === 'muted';
  const round = (size: number) => ({ width: size, height: size, borderRadius: size / 2, alignItems: 'center' as const, justifyContent: 'center' as const });
  const control = t.dimension.container.touchTarget.min + spacer.sp16;

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface.neutral.muted, paddingTop: insets.top + spacer.sp16, paddingBottom: Math.max(insets.bottom, spacer.sp24), paddingHorizontal: margin.screen }}>
      <Text style={[t.typography.caption, { color: t.color.text.neutral.subtext, textAlign: 'center' }]}>
        {s.dayN(day)} · {s.phase[phase]}
      </Text>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacer.sp24 }}>
        <View style={{ ...round(AVATAR), overflow: 'visible' }}>
          <Rings state={state} level={level} color={t.color.text.brand.active} />
          <Pressable
            role="button"
            aria-label={status}
            onPress={tap}
            style={{ opacity: muted ? 0.5 : 1 }}
          >
            <Animated.View style={{ transform: [{ scale }] }}>
              <LinearGradient colors={brandGradient(t)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={round(AVATAR)}>
                <Icon name="cycle" color={t.color.button.primary.content} size={widthHeight.wh40} />
              </LinearGradient>
            </Animated.View>
          </Pressable>
        </View>
        <View style={{ alignItems: 'center', gap: spacer.sp8, minHeight: spacer.sp48 * 2 }}>
          <Text style={[t.typography.heading.md, { color: t.color.text.neutral.body }]}>Rhea</Text>
          <Text role="status" aria-live="polite" style={[t.typography.body.md, { color: t.color.text.neutral.subtext, textAlign: 'center' }]}>
            {status}
          </Text>
          {note && state === 'listening' ? (
            <Text style={[t.typography.body.sm, { color: t.color.text.neutral.muted, textAlign: 'center' }]}>
              {note === 'notHeard' ? s.speakingNotHeard : s.speakingFailed}
            </Text>
          ) : heard && state !== 'listening' ? (
            <Text numberOfLines={2} style={[t.typography.body.sm, { color: t.color.text.neutral.muted, textAlign: 'center' }]}>
              “{heard}”
            </Text>
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacer.sp32 }}>
        <Pressable
          role="button"
          aria-label={muted ? s.unmute : s.mute}
          disabled={state === 'denied' || state === 'unavailable'}
          onPress={toggleMute}
          style={({ pressed }) => ({ ...round(control), backgroundColor: muted ? t.color.surface.neutral.inverse : t.color.surface.neutral.base, opacity: pressed ? 0.8 : 1 })}
        >
          <Icon name={muted ? 'mic-off' : 'mic'} color={muted ? t.color.text.neutral.inverse : t.color.text.neutral.body} />
        </Pressable>
        <Pressable
          role="button"
          aria-label={s.endTalk}
          onPress={() => router.back()}
          style={({ pressed }) => ({ ...round(control), backgroundColor: t.color.surface.feedback.error.surface, opacity: pressed ? 0.8 : 1 })}
        >
          <Icon name="close" tone="error" />
        </Pressable>
      </View>
    </View>
  );
}
