export interface Gauge {
  stitches: number; // Stitches per 10cm
  rows: number;     // Rows per 10cm
}

export interface Project {
  id: string;
  name: string;
  currentRows: number;
  targetRows: number;
  targetStitches: number;
  createdAt: number;
  notes?: string;
  gauge?: Gauge;
  presetId?: string;
  targetWidth?: number;
  targetHeight?: number;
  isConfirmed?: boolean;
}

export type TabType = 'calculator' | 'counter' | 'disminuciones' | 'equivalencias';
