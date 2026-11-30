import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { phases, type Phase } from '../cycle';
import { useTheme } from '../theme';

export type AuroraSkyProps = {
  phase: Phase;
  /** Today's energy, 0–1. Low days are dim and slow; peak days bright and quicker. */
  energy: number;
};

type Blob = {
  color: string;
  /** Centre as a share of the screen width and height. */
  x: number;
  y: number;
  /** Diameter as a share of the screen width. */
  size: number;
  /** How far it drifts, as a share of the screen width. */
  drift: [number, number];
  /** Phase offset of the loop so the blobs never move in step. */
  delay: number;
};

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

function DriftingBlob({ blob, id, width, height, duration, strength, still }: {
  blob: Blob;
  id: string;
  width: number;
  height: number;
  duration: number;
  strength: number;
  still: boolean;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) {
      progress.setValue(0);
      return;
    }
    const half = (to: number) =>
      Animated.timing(progress, { toValue: to, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' });
    const loop = Animated.loop(Animated.sequence([half(1), half(0)]));
    const start = setTimeout(() => loop.start(), blob.delay * duration);
    return () => {
      clearTimeout(start);
      loop.stop();
    };
  }, [still, duration, blob.delay, progress]);

  const d = blob.size * width;
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, blob.drift[0] * width] });
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, blob.drift[1] * width] });
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: blob.x * width - d / 2,
        top: blob.y * height - d / 2,
        width: d,
        height: d,
        transform: [{ translateX }, { translateY }, { scale }],
      }}
    >
      <Svg width={d} height={d}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={blob.color} stopOpacity={0.9 * strength} />
            <Stop offset="0.5" stopColor={blob.color} stopOpacity={0.4 * strength} />
            <Stop offset="1" stopColor={blob.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={d / 2} cy={d / 2} r={d / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/**
 * Full-screen aurora in the phase colours: soft lights drifting behind the whole screen.
 * Energy sets the mood: dim and slow on low days, brighter and quicker at the peak.
 * The brand's coral and violet add range, and the next phase's colour hints at where the cycle is heading.
 * Holds still when the phone asks for reduced motion. Decorative only.
 */
export function AuroraSky({ phase, energy }: AuroraSkyProps) {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  const still = useReduceMotion();
  const e = Math.min(1, Math.max(0, energy));
  const next = phases[(phases.indexOf(phase) + 1) % phases.length];
  const gradient = t.color.button.primary.gradient;
  const strength = 0.5 + 0.5 * e;
  const duration = Math.round(12000 - 7000 * e);

  const blobs: Blob[] = [
    // Today's phase leads; the brand's coral and violet ends widen the palette so every phase
    // shows a range of colour, not one tint; the next phase glows faintly in the middle.
    { color: t.color.phase[phase].solid, x: 0.15, y: 0.18, size: 1.1, drift: [0.3, 0.16], delay: 0 },
    { color: gradient.stop1, x: 1, y: 0.12, size: 0.8, drift: [-0.28, 0.18], delay: 0.6 },
    { color: gradient.stop4, x: 0.95, y: 0.44, size: 0.95, drift: [-0.36, 0.1], delay: 0.3 },
    { color: t.color.phase[next].solid, x: 0.25, y: 0.58, size: 0.8, drift: [0.28, -0.2], delay: 0.9 },
  ];

  return (
    <View pointerEvents="none" aria-hidden style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: t.color.surface.neutral.muted }]}>
      {blobs.map((b, i) => (
        <DriftingBlob key={i} blob={b} id={`sky-${i}`} width={width} height={height} duration={duration} strength={strength} still={still} />
      ))}
      {/* Darkens the bottom so Rhea's note and the tab bar sit on calm ground. */}
      <LinearGradient
        colors={['transparent', t.color.surface.neutral.muted]}
        start={{ x: 0, y: 0.55 }}
        end={{ x: 0, y: 0.95 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
