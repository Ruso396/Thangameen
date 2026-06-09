import { StyleSheet, View } from 'react-native';

import FlatLineChartIcon from '@/src/components/svg/FlatLineChartIcon';
import FlatMinusIcon from '@/src/components/svg/FlatMinusIcon';
import LineChartIcon from '@/src/components/svg/LineChartIcon';
import TrendArrowIcon from '@/src/components/svg/TrendArrowIcon';
import { colors } from '@/src/constants/theme';
import { type RateTrend, rateTrendColor } from '@/src/utils/rateTrend';

type Props = {
  trend: RateTrend;
  variant: 'chart' | 'arrow';
  arrowSize?: number;
  chartWidth?: number;
  chartHeight?: number;
};

export default function RateTrendIndicator({
  trend,
  variant,
  arrowSize = 9,
  chartWidth = 76,
  chartHeight = 40,
}: Props) {
  const trendColor = rateTrendColor(trend, {
    up: colors.successGreen,
    down: '#D32F2F',
    neutral: colors.greyMuted,
  });

  if (variant === 'chart') {
    if (trend === 'neutral') {
      return <FlatLineChartIcon width={chartWidth} height={chartHeight} color={trendColor} />;
    }

    return (
      <View style={trend === 'down' ? styles.chartFlip : undefined}>
        <LineChartIcon width={chartWidth} height={chartHeight} color={trendColor} />
      </View>
    );
  }

  if (trend === 'neutral') {
    return <FlatMinusIcon size={arrowSize} color={trendColor} />;
  }

  return (
    <TrendArrowIcon
      size={arrowSize}
      color={trendColor}
      direction={trend === 'up' ? 'up' : 'down'}
    />
  );
}

const styles = StyleSheet.create({
  chartFlip: {
    transform: [{ scaleY: -1 }],
  },
});
