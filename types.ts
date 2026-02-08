export type BlockCategory = 'variable' | 'physics' | 'math';

export interface BlockData {
  id: string;
  label: string;
  value: string;
  category: BlockCategory;
  isDraggable: boolean;
  tooltip?: string;
}

export interface SimulationParams {
  velocity: number;
  angle: number; // in degrees
  duration: number;
}

export interface SimulationDataPoint {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ke: number;
  pe: number;
}
