import Svg, { Path } from 'react-native-svg';

type Props = { width?: number; height?: number; color?: string };

export default function LineChartIcon({
  width = 90,
  height = 50,
  color = '#8B1E2D',
}: Props) {
  return (
    <Svg width={width} height={height} viewBox="0 0 90 50" fill="none">
      <Path
        d="M4 42 L18 32 L32 36 L46 22 L60 26 L74 12 L86 8"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M4 42 L18 32 L32 36 L46 22 L60 26 L74 12 L86 8 L86 46 L4 46 Z"
        fill={color}
        opacity={0.08}
      />
    </Svg>
  );
}
