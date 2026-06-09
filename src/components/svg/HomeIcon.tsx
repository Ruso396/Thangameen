import Svg, { Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
  isActive?: boolean;
};

// Rounded roof + body with arched doorway (evenodd cutout)
const HOUSE_PATH = `
M 3.4 10.8
C 3 10.1 3.3 9.2 4 8.8
L 10.4 4.3
C 11.1 3.8 12.9 3.8 13.6 4.3
L 20 8.8
C 20.7 9.2 21 10.1 20.6 10.8
L 19.2 11.1
V 18.4
C 19.2 20.2 17.7 21.7 15.9 21.7
H 8.1
C 6.3 21.7 4.8 20.2 4.8 18.4
V 11.1
L 3.4 10.8
Z
M 10.35 21.7
V 16.6
C 10.35 15.3 11.15 14.4 12 14.4
C 12.85 14.4 13.65 15.3 13.65 16.6
V 21.7
H 10.35
Z
`;

export default function HomeIcon({
  size = 24,
  color = '#AAAAAA',
}: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path fillRule="evenodd" fill={color} d={HOUSE_PATH} />
    </Svg>
  );
}
