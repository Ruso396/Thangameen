import Svg, { Path, Rect } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function DocumentIcon({ size = 28, color = '#8B1E2D' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Rect x="6" y="4" width="16" height="20" rx="2" stroke={color} strokeWidth={1.6} />
      <Path d="M10 10H18M10 14H18M10 18H14" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}
