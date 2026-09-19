export type IndicatorType =
  | 'VOLUME'
  | 'SMA'
  | 'EMA'
  | 'RSI'
  | 'MACD';

export interface IndicatorParameters {
  period?: number;
  fastPeriod?: number;
  slowPeriod?: number;
  signalPeriod?: number;
}

export interface IndicatorConfiguration {
  id: string;
  type: IndicatorType;
  displayName: string;
  enabled: boolean;
  color: string;
  parameters: IndicatorParameters;
}
