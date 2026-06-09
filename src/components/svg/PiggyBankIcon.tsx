import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function PiggyBankIcon({ size = 28, color = '#8B1E2D' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Ellipse cx="14" cy="15" rx="10" ry="8" stroke={color} strokeWidth={1.6} />
      <Circle cx="20" cy="13" r="2" fill={color} />
      <Path d="M6 13C4 11 3 9 4 7" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M10 7V5M18 7V5" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M8 19H20" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Circle cx="11" cy="14" r="1" fill={color} />
    </Svg>
  );
}
