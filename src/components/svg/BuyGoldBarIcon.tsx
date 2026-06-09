import Svg, { Path } from 'react-native-svg';

type Props = {
  size?: number;
};

export default function BuyGoldBarIcon({ size = 20 }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M7 4C4.5 4 2.5 4.7 2.5 6C2.5 7.3 4.5 8 7 8C9.5 8 11.5 7.3 11.5 6C11.5 4.7 9.5 4 7 4Z"
        fill="#F4C430"
      />

      <Path
        d="M7 8C4.5 8 2.5 7.3 2.5 6V9C2.5 10.3 4.5 11 7 11C9.5 11 11.5 10.3 11.5 9V6C11.5 7.3 9.5 8 7 8Z"
        fill="#E3B12A"
      />

      <Path
        d="M16.5 8C13.5 8 11 8.8 11 10.5C11 12.2 13.5 13 16.5 13C19.5 13 22 12.2 22 10.5C22 8.8 19.5 8 16.5 8Z"
        fill="#F4C430"
      />

      <Path
        d="M16.5 13C13.5 13 11 12.2 11 10.5V14C11 15.7 13.5 16.5 16.5 16.5C19.5 16.5 22 15.7 22 14V10.5C22 12.2 19.5 13 16.5 13Z"
        fill="#E3B12A"
      />

      <Path
        d="M12 14C8.5 14 5.5 15 5.5 17C5.5 19 8.5 20 12 20C15.5 20 18.5 19 18.5 17C18.5 15 15.5 14 12 14Z"
        fill="#D9A520"
      />
    </Svg>
  );
}