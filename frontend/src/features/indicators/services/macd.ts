import type { PricePoint } from './sma';
import { calculateEMA } from './ema';

export interface MacdDataPoint {
  date: string;
  macd: number;
  signal: number;
  histogram: number;
}

interface ValuePoint {
  date: string;
  value: number;
}

function calculateEmaValues(
  points: ValuePoint[],
  period: number
): ValuePoint[] {
  if (points.length < period) {
    return [];
  }

  const result: ValuePoint[] = [];
  const smoothingFactor = 2 / (period + 1);

  let initialSum = 0;

  for (let index = 0; index < period; index += 1) {
    initialSum += points[index].value;
  }

  let previousEma = initialSum / period;

  result.push({
    date: points[period - 1].date,
    value: previousEma
  });

  for (
    let index = period;
    index < points.length;
    index += 1
  ) {
    const currentEma =
      points[index].value * smoothingFactor +
      previousEma * (1 - smoothingFactor);

    result.push({
      date: points[index].date,
      value: currentEma
    });

    previousEma = currentEma;
  }

  return result;
}

export function calculateMACD(
  prices: PricePoint[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MacdDataPoint[] {
  if (
    !Number.isInteger(fastPeriod) ||
    fastPeriod <= 0
  ) {
    throw new Error(
      'MACD fast period must be a positive integer'
    );
  }

  if (
    !Number.isInteger(slowPeriod) ||
    slowPeriod <= 0
  ) {
    throw new Error(
      'MACD slow period must be a positive integer'
    );
  }

  if (
    !Number.isInteger(signalPeriod) ||
    signalPeriod <= 0
  ) {
    throw new Error(
      'MACD signal period must be a positive integer'
    );
  }

  if (fastPeriod >= slowPeriod) {
    throw new Error(
      'MACD fast period must be less than slow period'
    );
  }

  const minimumPriceCount =
    slowPeriod + signalPeriod - 1;

  if (prices.length < minimumPriceCount) {
    return [];
  }

  const fastEma = calculateEMA(
    prices,
    fastPeriod
  );

  const slowEma = calculateEMA(
    prices,
    slowPeriod
  );

  const fastEmaByDate = new Map(
    fastEma.map((point) => [
      point.date,
      point.value
    ])
  );

  const macdLine: ValuePoint[] = [];

  slowEma.forEach((slowPoint) => {
    const fastValue =
      fastEmaByDate.get(slowPoint.date);

    if (fastValue === undefined) {
      return;
    }

    macdLine.push({
      date: slowPoint.date,
      value: fastValue - slowPoint.value
    });
  });

  const signalLine = calculateEmaValues(
    macdLine,
    signalPeriod
  );

  const macdByDate = new Map(
    macdLine.map((point) => [
      point.date,
      point.value
    ])
  );

  return signalLine.map((signalPoint) => {
    const macdValue =
      macdByDate.get(signalPoint.date);

    if (macdValue === undefined) {
      throw new Error(
        `MACD value missing for ${signalPoint.date}`
      );
    }

    return {
      date: signalPoint.date,
      macd: macdValue,
      signal: signalPoint.value,
      histogram:
        macdValue - signalPoint.value
    };
  });
}
