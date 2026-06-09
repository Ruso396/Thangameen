import Svg, { Path } from 'react-native-svg';

type Props = { width?: number; height?: number; color?: string };

export default function FlatLineChartIcon({
  width = 90,
  height = 50,
  color = '#999999',
}: Props) {
  const midY = height / 2;

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <Path
        d={`M4 ${midY} L${width - 4} ${midY}`}
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <Path
        d={`M4 ${midY} L${width - 4} ${midY} L${width - 4} ${height - 4} L4 ${height - 4} Z`}
        fill={color}
        opacity={0.08}
      />
    </Svg>
  );
}
