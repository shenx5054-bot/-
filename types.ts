
export enum TreeState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}

export interface OrnamentData {
  chaosPos: [number, number, number];
  targetPos: [number, number, number];
  weight: number;
  color: string;
  type: 'ball' | 'gift' | 'light';
}

export interface PolaroidData {
  chaosPos: [number, number, number];
  targetPos: [number, number, number];
  rotation: [number, number, number];
  imageUrl: string;
}

export interface GestureData {
  isOpen: boolean;
  position: { x: number; y: number };
}
