import type { PricePoint } from './sma';

export interface EmaDataPoint {
  date: string;
  value: number;
}

export function calculateEMA(
  prices: PricePoint[],
  period: number
): EmaDataPoint[] {
  if (!Number.isInteger(period) || period <= 0) {
    throw new Error(
      'EMA period must be a positive integer'
    );
  }

  if (prices.length < period) {
    return [];
  }

  const result: EmaDataPoint[] = [];
  const smoothingFactor = 2 / (period + 1);

  let initialSum = 0;

  for (let index = 0; index < period; index += 1) {
    initialSum += prices[index].close;
  }

  let previousEma = initialSum / period;

  result.push({
    date: prices[period - 1].date,
    value: previousEma
  });

  for (
    let index = period;
    index < prices.length;
    index += 1
  ) {
    const currentEma =
      prices[index].close * smoothingFactor +
      previousEma * (1 - smoothingFactor);

    result.push({
      date: prices[index].date,
      value: currentEma
    });

    previousEma = currentEma;
  }

  return result;
}
