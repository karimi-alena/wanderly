import { LinearGradient } from 'expo-linear-gradient';
import { brandGradient } from '../effects';
import { useTheme } from '../theme';
import { Icon } from '../components/Icon';

export type RheaAvatarProps = { size?: 'small' | 'medium' };

/** Rhea's face in the app: the cycle-ring mark on the brand gradient. */
export function RheaAvatar({ size = 'medium' }: RheaAvatarProps) {
  const t = useTheme();
  const { widthHeight } = t.dimension;
  const px = size === 'small' ? widthHeight.wh32 : widthHeight.wh40;
  return (
    <LinearGradient
      colors={brandGradient(t)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: px, height: px, borderRadius: t.radius.full, alignItems: 'center', justifyContent: 'center' }}
      aria-label="Rhea"
      role="img"
    >
      <Icon name="cycle" color={t.color.button.primary.content} size={size === 'small' ? widthHeight.wh16 : widthHeight.wh20} />
    </LinearGradient>
  );
}
