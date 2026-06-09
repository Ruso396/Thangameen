import Svg, { Rect } from 'react-native-svg';

type Props = { size?: number; color?: string };

const LINE_HEIGHT = 4;
const GAP = 8;

export default function HamburgerIcon({ size = 24, color = '#FFFFFF' }: Props) {
  const width = size;
  const height = (size * 20) / 24;

  return (
    <Svg width={width} height={height} viewBox="0 0 26 28" fill="none">
      <Rect
        x={0}
        y={0}
        width={26}
        height={LINE_HEIGHT}
        rx={LINE_HEIGHT / 2}
        ry={LINE_HEIGHT / 2}
        fill={color}
      />
      <Rect
        x={0}
        y={LINE_HEIGHT + GAP}
        width={18}
        height={LINE_HEIGHT}
        rx={LINE_HEIGHT / 2}
        ry={LINE_HEIGHT / 2}
        fill={color}
      />
      <Rect
        x={0}
        y={(LINE_HEIGHT + GAP) * 2}
        width={26}
        height={LINE_HEIGHT}
        rx={LINE_HEIGHT / 2}
        ry={LINE_HEIGHT / 2}
        fill={color}
      />
    </Svg>
  );
}
