export type DrawingType =
  | 'TREND_LINE'
  | 'SUPPORT'
  | 'RESISTANCE';

export interface DrawingPoint {
  time: string;
  price: number;
}

export interface DrawingConfiguration {
  id: string;
  type: DrawingType;
  visible: boolean;
  startPoint: DrawingPoint;
  endPoint: DrawingPoint;
}