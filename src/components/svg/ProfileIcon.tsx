import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
  isActive?: boolean;
};

export default function ProfileIcon({
  size = 24,
  color = '#AAAAAA',
  isActive = false,
}: Props) {
  if (isActive) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="8" r="4" fill={color} />
        <Path
          d="M4 21C4 17 7.5 14 12 14C16.5 14 20 17 20 21"
          fill={color}
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={1.8} fill="none" />
      <Path
        d="M4 21C4 17 7.5 14 12 14C16.5 14 20 17 20 21"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
