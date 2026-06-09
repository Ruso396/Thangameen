export type RateTrend = 'up' | 'down' | 'neutral';

export type ParsedRateChange = {
  trend: RateTrend;
  percent: number | null;
  label: string | null;
};

/** Parses API `change_percent` (current vs previous DB rate). */
export function parseRateChangePercent(
  changePercent: string | null | undefined
): ParsedRateChange {
  if (changePercent === null || changePercent === undefined || changePercent === '') {
    return { trend: 'neutral', percent: null, label: null };
  }

  const num = Number(changePercent);
  if (Number.isNaN(num)) {
    return { trend: 'neutral', percent: null, label: null };
  }

  if (Math.abs(num) < 0.005) {
    return { trend: 'neutral', percent: 0, label: '0.00%' };
  }

  const trend: RateTrend = num > 0 ? 'up' : 'down';
  const sign = num > 0 ? '+' : '';
  return {
    trend,
    percent: num,
    label: `${sign}${num.toFixed(2)}%`,
  };
}

export function rateTrendColor(
  trend: RateTrend,
  options?: { up?: string; down?: string; neutral?: string }
): string {
  const up = options?.up ?? '#2FA84F';
  const down = options?.down ?? '#D32F2F';
  const neutral = options?.neutral ?? '#999999';

  if (trend === 'up') {
    return up;
  }
  if (trend === 'down') {
    return down;
  }
  return neutral;
}
