import type { PricePoint } from './sma';

export interface RsiDataPoint {
  date: string;
  value: number;
}

export function calculateRSI(
  prices: PricePoint[],
  period: number
): RsiDataPoint[] {
  if (!Number.isInteger(period) || period <= 0) {
    throw new Error(
      'RSI period must be a positive integer'
    );
  }

  if (prices.length <= period) {
    return [];
  }

  const result: RsiDataPoint[] = [];

  let gainSum = 0;
  let lossSum = 0;

  for (let index = 1; index <= period; index += 1) {
    const change =
      prices[index].close - prices[index - 1].close;

    if (change > 0) {
      gainSum += change;
    } else {
      lossSum += Math.abs(change);
    }
  }

  let averageGain = gainSum / period;
  let averageLoss = lossSum / period;

  const calculateRsiValue = (
    avgGain: number,
    avgLoss: number
  ): number => {
    if (avgLoss === 0) {
      return 100;
    }

    if (avgGain === 0) {
      return 0;
    }

    const relativeStrength = avgGain / avgLoss;

    return 100 - 100 / (1 + relativeStrength);
  };

  result.push({
    date: prices[period].date,
    value: calculateRsiValue(
      averageGain,
      averageLoss
    )
  });

  for (
    let index = period + 1;
    index < prices.length;
    index += 1
  ) {
    const change =
      prices[index].close - prices[index - 1].close;

    const gain =
      change > 0 ? change : 0;

    const loss =
      change < 0 ? Math.abs(change) : 0;

    averageGain =
      (averageGain * (period - 1) + gain) /
      period;

    averageLoss =
      (averageLoss * (period - 1) + loss) /
      period;

    result.push({
      date: prices[index].date,
      value: calculateRsiValue(
        averageGain,
        averageLoss
      )
    });
  }

  return result;
}
