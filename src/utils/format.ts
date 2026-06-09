export function formatInr(value: string | number): string {
  const num = Number(value);
  if (Number.isNaN(num)) {
    return '₹ 0.00';
  }
  return `₹ ${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatInrWhole(value: string | number): string {
  const num = Number(value);
  if (Number.isNaN(num)) {
    return '₹ 0';
  }
  return `₹ ${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

/**
 * Format rate numbers for admin (and rates UI) with a premium look:
 * - Max 2 decimals
 * - Remove '.00' entirely
 * - Keep 2 decimals when not all zeros (e.g. 5000.50 stays 5000.50)
 */
export function formatRateNumber(value: string | number): string {
  const num = Number(value);
  if (Number.isNaN(num)) {
    return '0';
  }

  const fixed = num.toFixed(2); // always 2 decimals
  const [intPart, decPart] = fixed.split('.');
  if (decPart === '00') {
    return intPart;
  }
  return `${intPart}.${decPart}`;
}

export function formatRateInr(value: string | number): string {
  const num = Number(value);
  if (Number.isNaN(num)) {
    return '₹ 0';
  }

  const fixed = num.toFixed(2);
  const [intPartRaw, decPart] = fixed.split('.');
  const intPart = Number(intPartRaw).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  });

  if (decPart === '00') {
    return `₹ ${intPart}`;
  }
  return `₹ ${intPart}.${decPart}`;
}

export function formatGrams(value: string | number, maxDecimals = 8): string {
  const num = Number(value);
  if (Number.isNaN(num) || num === 0) {
    return '0 g';
  }
  const formatted = num.toFixed(maxDecimals).replace(/\.?0+$/, '');
  return `${formatted} g`;
}

/** Rounded grams for UI display only (max 4 decimal places). */
export function formatGramsDisplay(value: string | number): string {
  const num = Number(value);
  if (Number.isNaN(num) || num === 0) {
    return '0 g';
  }
  const formatted = num.toFixed(4).replace(/\.?0+$/, '');
  return `${formatted} g`;
}

export function calculateGramsFromAmount(amount: string, ratePerGram: string): string {
  const amt = Number(amount);
  const rate = Number(ratePerGram);
  if (Number.isNaN(amt) || Number.isNaN(rate) || rate <= 0 || amt <= 0) {
    return '0';
  }
  const grams = amt / rate;
  return grams.toFixed(8);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export type ProfitLossSign = 'positive' | 'negative' | 'zero';

export function parseProfitLoss(value: string): { text: string; sign: ProfitLossSign } {
  const num = Number(value);
  const abs = Math.abs(num);

  if (abs < 0.005) {
    return {
      text: formatInr(0),
      sign: 'zero',
    };
  }

  if (num > 0) {
    return {
      text: `+ ${formatInr(abs)}`,
      sign: 'positive',
    };
  }

  return {
    text: formatInr(abs),
    sign: 'negative',
  };
}

export function profitLossColor(sign: ProfitLossSign): string {
  if (sign === 'positive') {
    return '#24A148';
  }
  if (sign === 'negative') {
    return '#8B1E2D';
  }
  return '#808080';
}

/** Absolute INR value for profit/loss display (no +/- prefix). */
export function formatProfitLossValue(value: string): string {
  const num = Number(value);
  if (Number.isNaN(num) || Math.abs(num) < 0.005) {
    return formatInr(0);
  }
  return formatInr(Math.abs(num));
}
