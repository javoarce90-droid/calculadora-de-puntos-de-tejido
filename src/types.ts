export interface Gauge {
  stitches: number; // Stitches per 10cm
  rows: number;     // Rows per 10cm
}

/**
 * Muestra de tensión reutilizable. La tejedora la calcula una sola vez por
 * aguja + tipo de lana/tela y la reutiliza cada vez que crea o recalcula un
 * proyecto. Se persiste de forma independiente a los proyectos.
 */
export interface Muestra {
  id: string;
  name: string;       // Auto: `Aguja ${needle} · ${yarn}`, editable por la usuaria
  needle: string;     // Nº de aguja como texto (admite "4.5", "6", "8 mm")
  yarn: string;       // Tipo de lana / tela
  stitches: number;   // Puntos en 10 cm
  rows: number;       // Vueltas en 10 cm
  createdAt: number;
  updatedAt?: number;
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
