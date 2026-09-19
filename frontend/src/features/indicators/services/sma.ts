export interface SmaDataPoint {
  date: string;
  value: number;
}

export interface PricePoint {
  date: string;
  close: number;
}

export function calculateSMA(
  prices: PricePoint[],
  period: number
): SmaDataPoint[] {
  if (!Number.isInteger(period) || period <= 0) {
    throw new Error(
      'SMA period must be a positive integer'
    );
  }

  if (prices.length < period) {
    return [];
  }

  const result: SmaDataPoint[] = [];
  let rollingSum = 0;

  for (let index = 0; index < prices.length; index += 1) {
    rollingSum += prices[index].close;

    if (index >= period) {
      rollingSum -= prices[index - period].close;
    }

    if (index >= period - 1) {
      result.push({
        date: prices[index].date,
        value: rollingSum / period
      });
    }
  }

  return result;
}