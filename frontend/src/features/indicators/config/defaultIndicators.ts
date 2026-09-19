import type { IndicatorConfiguration } from '../types/indicator';

export const DEFAULT_MACD_PARAMETERS = {
  fastPeriod: 12,
  slowPeriod: 26,
  signalPeriod: 9
} as const;

export const INITIAL_INDICATORS: IndicatorConfiguration[] = [
  {
    id: 'volume-1',
    type: 'VOLUME',
    displayName: 'Volume',
    enabled: false,
    color: '#26a69a',
    parameters: {}
  },
  {
    id: 'sma-20',
    type: 'SMA',
    displayName: 'SMA (20)',
    enabled: false,
    color: '#2196f3',
    parameters: {
      period: 20
    }
  },
  {
    id: 'sma-50',
    type: 'SMA',
    displayName: 'SMA (50)',
    enabled: false,
    color: '#ff9800',
    parameters: {
      period: 50
    }
  },
  {
    id: 'sma-200',
    type: 'SMA',
    displayName: 'SMA (200)',
    enabled: false,
    color: '#9c27b0',
    parameters: {
      period: 200
    }
  },
  {
    id: 'ema-20',
    type: 'EMA',
    displayName: 'EMA (20)',
    enabled: false,
    color: '#ff9800',
    parameters: {
      period: 20
    }
  },
  {
    id: 'rsi-14',
    type: 'RSI',
    displayName: 'RSI (14)',
    enabled: false,
    color: '#9c27b0',
    parameters: {
      period: 14
    }
  },
  {
    id: 'macd-1',
    type: 'MACD',
    displayName: 'MACD (12, 26, 9)',
    enabled: false,
    color: '#4caf50',
    parameters: {
      ...DEFAULT_MACD_PARAMETERS
    }
  }
];

export const DEFAULT_INDICATOR_IDS = new Set(
  INITIAL_INDICATORS.map((indicator) => indicator.id)
);
