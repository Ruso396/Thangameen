import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
  isActive?: boolean;
};

export default function PieChartIcon({
  size = 24,
  color = '#AAAAAA',
  isActive = false,
}: Props) {
  if (isActive) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="9" fill={color} />
        <Path d="M12 3V12H21" fill="#FFFFFF" />
        <Path d="M12 12L18 18" stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} fill="none" />
      <Path d="M12 3V12L18 18" stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      <Path d="M12 12H21" stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
