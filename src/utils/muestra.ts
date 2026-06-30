import { Muestra } from '../types';

/**
 * Nombre automático de una muestra a partir de la aguja y la lana.
 * Ej. ("6", "Lana gruesa") -> "Aguja 6 · Lana gruesa".
 * Degrada con elegancia si falta algún dato.
 */
export function defaultMuestraName(needle: string, yarn: string): string {
  const n = needle.trim();
  const y = yarn.trim();
  const aguja = n ? `Aguja ${n}` : '';
  if (aguja && y) return `${aguja} · ${y}`;
  if (aguja) return aguja;
  if (y) return y;
  return 'Mi muestra';
}

/** Resumen corto de la tensión, ej. "20 pts · 28 vueltas en 10 cm". */
export function muestraSummary(m: Pick<Muestra, 'stitches' | 'rows'>): string {
  return `${m.stitches} pts · ${m.rows} vueltas en 10 cm`;
}

export function newMuestraId(): string {
  return 'muestra-' + Math.random().toString(36).substring(2, 9);
}
