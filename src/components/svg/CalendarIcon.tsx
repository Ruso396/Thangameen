import Svg, { Circle, Path, Rect } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function CalendarIcon({ size = 28, color = '#8B1E2D' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Rect x="4" y="6" width="20" height="18" rx="2" stroke={color} strokeWidth={1.6} />
      <Path d="M4 11H24" stroke={color} strokeWidth={1.6} />
      <Path d="M9 4V8M19 4V8" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M10 16H18" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Circle cx="20" cy="20" r="5" fill={color} />
      <Path d="M20 18V20L21 21" stroke="#FFFFFF" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}
