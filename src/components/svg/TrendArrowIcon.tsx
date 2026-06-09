import Svg, { Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
  direction: 'up' | 'down';
};

export default function TrendArrowIcon({ size = 11, color = '#24A148', direction }: Props) {
  const strokeWidth = Math.max(1.4, size * 0.16);

  if (direction === 'up') {
    return (
      <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
        <Path
          d="M1.5 10.5 L10.5 1.5"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <Path
          d="M6 1.5 H10.5 V6"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path
        d="M1.5 1.5 L10.5 10.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Path
        d="M6 10.5 H10.5 V6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
