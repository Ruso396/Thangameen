import Svg, { Rect } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function SilverBarIcon({ size = 20, color = '#9CA3AF' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Rect x="2" y="12" width="16" height="5" rx="1" fill={color} />
      <Rect x="4" y="8" width="12" height="4" rx="1" fill={color} opacity={0.85} />
      <Rect x="6" y="4" width="8" height="4" rx="1" fill={color} opacity={0.7} />
    </Svg>
  );
}
