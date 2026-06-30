import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

interface NumberFieldProps {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  /** Incremento de los botones +/-. */
  step?: number;
  /** Etiqueta de unidad dentro del campo (ej. "pts", "cm", "vueltas"). */
  suffix?: string;
  ariaLabel?: string;
  /** Mostrar los botones grandes de +/-. Por defecto true. */
  showSteppers?: boolean;
  id?: string;
  /** Sonido opcional al tocar +/- (clic de feedback). */
  onStep?: () => void;
  /** Clases extra para el contenedor del input. */
  className?: string;
}

/**
 * Campo numérico pensado para móvil y público +50.
 *
 * Arregla el bug clásico del <input type="number"> controlado que clampea en
 * cada tecla: mientras el campo está enfocado se edita un "borrador" de texto
 * libre (admite vacío y valores parciales), se selecciona todo al enfocar para
 * que escribir reemplace, y recién se valida/clampea al salir (blur o Enter).
 */
export default function NumberField({
  value,
  onChange,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  suffix,
  ariaLabel,
  showSteppers = true,
  id,
  onStep,
  className = '',
}: NumberFieldProps) {
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);

  // Mientras edita mostramos el borrador; si no, el valor controlado.
  const display = focused ? draft : String(value);

  const clamp = (n: number) => Math.max(min, Math.min(max, n));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/[^0-9]/g, '');
    setDraft(cleaned);
    // Commit en vivo (sin clampear) para que las previsualizaciones reaccionen.
    // El vacío NO commitea: deja el último valor hasta que se valide al salir.
    if (cleaned !== '') onChange(Number(cleaned));
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    setDraft(String(value));
    // Seleccionar todo: un toque y a escribir reemplaza el número entero.
    const el = e.target;
    requestAnimationFrame(() => el.select());
  };

  const handleBlur = () => {
    setFocused(false);
    const n = draft === '' ? min : Number(draft);
    const finalValue = clamp(Number.isNaN(n) ? value : n);
    setDraft(String(finalValue));
    onChange(finalValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') e.currentTarget.blur();
  };

  const handleStep = (delta: number) => {
    const base = focused && draft !== '' ? Number(draft) : value;
    const finalValue = clamp((Number.isNaN(base) ? value : base) + delta);
    setDraft(String(finalValue));
    onChange(finalValue);
    onStep?.();
  };

  const input = (
    <div className={`flex-1 relative ${className}`}>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={ariaLabel}
        value={display}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={`w-full h-11 text-center ${suffix ? 'pr-12' : ''} text-base font-bold rounded-lg bg-white border border-[#D5C7B8] text-[#4A443F] focus-visible:outline-hidden focus:border-[#A67C52]`}
      />
      {suffix && (
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#7D6B5D] pointer-events-none">
          {suffix}
        </span>
      )}
    </div>
  );

  if (!showSteppers) return input;

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={`Restar${ariaLabel ? ' ' + ariaLabel : ''}`}
        onClick={() => handleStep(-step)}
        className="w-11 h-11 shrink-0 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
      >
        <Minus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
      </button>

      {input}

      <button
        type="button"
        aria-label={`Sumar${ariaLabel ? ' ' + ariaLabel : ''}`}
        onClick={() => handleStep(step)}
        className="w-11 h-11 shrink-0 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
      >
        <Plus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
      </button>
    </div>
  );
}
