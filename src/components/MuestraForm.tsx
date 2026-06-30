import React, { useState } from 'react';
import { Muestra } from '../types';
import { defaultMuestraName } from '../utils/muestra';
import NumberField from './NumberField';
import { Info, Check, X } from 'lucide-react';
import { playClickSound } from './AudioFeedback';

export interface MuestraFormData {
  name: string;
  needle: string;
  yarn: string;
  stitches: number;
  rows: number;
}

interface MuestraFormProps {
  /** Muestra a editar; null para crear una nueva. */
  initial: Muestra | null;
  onSave: (data: MuestraFormData) => void;
  onCancel: () => void;
  /** Mostrar el botón de cancelar (se oculta si no hay forma de volver). */
  showCancel?: boolean;
}

const NEEDLE_QUICK = ['3', '4', '4.5', '5', '6', '8', '10'];
const YARN_QUICK = ['Fina', 'Media', 'Gruesa', 'Muy gruesa'];

export default function MuestraForm({ initial, onSave, onCancel, showCancel = true }: MuestraFormProps) {
  const [needle, setNeedle] = useState(initial?.needle ?? '');
  const [yarn, setYarn] = useState(initial?.yarn ?? '');
  const [stitches, setStitches] = useState(initial?.stitches ?? 20);
  const [rows, setRows] = useState(initial?.rows ?? 28);
  const [name, setName] = useState(initial?.name ?? '');
  const [nameTouched, setNameTouched] = useState(!!initial?.name);
  const [showGuide, setShowGuide] = useState(false);

  // El nombre se auto-rellena desde aguja + lana hasta que la usuaria lo edita.
  const displayedName = nameTouched ? name : defaultMuestraName(needle, yarn);

  const handleSave = () => {
    const finalName = (nameTouched ? name.trim() : '') || defaultMuestraName(needle, yarn);
    onSave({ name: finalName, needle: needle.trim(), yarn: yarn.trim(), stitches, rows });
    playClickSound();
  };

  return (
    <div className="bg-[#FDFBF7] border border-[#EAE0D5] rounded-2xl p-4 md:p-5 space-y-4">
      <h4 className="font-serif font-bold text-lg text-[#4A443F]">
        {initial ? 'Editar tu muestra' : 'Crear tu muestra'}
      </h4>

      {/* Aguja */}
      <div className="space-y-1.5">
        <label htmlFor="muestra-needle" className="block text-sm font-bold text-[#4A443F]">
          ¿Con qué <span className="text-[#A67C52]">aguja</span> tejés?
        </label>
        <input
          id="muestra-needle"
          type="text"
          inputMode="decimal"
          value={needle}
          onChange={(e) => setNeedle(e.target.value)}
          placeholder="Ej. 6"
          className="w-full h-11 px-3 text-base font-semibold rounded-lg bg-white border border-[#D5C7B8] text-[#4A443F] focus-visible:outline-hidden focus:border-[#A67C52]"
        />
        <div className="flex flex-wrap gap-1.5">
          {NEEDLE_QUICK.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => { setNeedle(n); playClickSound(); }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer select-none ${
                needle === n
                  ? 'bg-[#A67C52] text-white border-[#A67C52]'
                  : 'bg-white text-[#7D6B5D] border-[#D5C7B8] hover:bg-[#F7F1E9]'
              }`}
            >
              N° {n}
            </button>
          ))}
        </div>
      </div>

      {/* Lana / tela */}
      <div className="space-y-1.5">
        <label htmlFor="muestra-yarn" className="block text-sm font-bold text-[#4A443F]">
          ¿Qué <span className="text-[#A67C52]">lana o tela</span> usás?
        </label>
        <input
          id="muestra-yarn"
          type="text"
          value={yarn}
          onChange={(e) => setYarn(e.target.value)}
          placeholder="Ej. Lana gruesa, algodón..."
          className="w-full h-11 px-3 text-base font-semibold rounded-lg bg-white border border-[#D5C7B8] text-[#4A443F] focus-visible:outline-hidden focus:border-[#A67C52]"
        />
        <div className="flex flex-wrap gap-1.5">
          {YARN_QUICK.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => { setYarn(y); playClickSound(); }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer select-none ${
                yarn === y
                  ? 'bg-[#A67C52] text-white border-[#A67C52]'
                  : 'bg-white text-[#7D6B5D] border-[#D5C7B8] hover:bg-[#F7F1E9]'
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      {/* Guía de medición (reubicada aquí) */}
      <div>
        <button
          type="button"
          onClick={() => setShowGuide(!showGuide)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F7F1E9] hover:bg-[#EAE0D5] text-[#A67C52] text-xs font-bold border border-[#EAE0D5] transition-all cursor-pointer select-none"
        >
          <Info className="w-3.5 h-3.5" />
          <span>{showGuide ? 'Ocultar guía de medición ▲' : '💡 ¿Cómo medir tu muestra? ▼'}</span>
        </button>
        {showGuide && (
          <div className="mt-2 p-3.5 rounded-xl bg-white border border-[#EAE0D5] text-xs text-[#6B5C4F] space-y-1.5 leading-relaxed">
            <p className="font-bold text-[#4A443F]">Guía fácil para medir tu muestra:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Teje un cuadrado de unos <strong>12 cm x 12 cm</strong> con tu lana.</li>
              <li>Apóyalo plano sobre una mesa, sin estirarlo.</li>
              <li>Con la cinta métrica, marca una sección de <strong>10 cm</strong>.</li>
              <li>Cuenta los <strong>puntos a lo ancho</strong> y las <strong>vueltas a lo alto</strong> en esos 10 cm.</li>
            </ol>
          </div>
        )}
      </div>

      {/* Puntos y vueltas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="bg-white p-3 rounded-xl border border-[#EAE0D5] space-y-2">
          <span className="text-sm font-bold text-[#4A443F] block">
            <span className="text-[#A67C52]">Puntos</span> en 10 cm <span className="text-xs font-medium text-[#7D6B5D]">(a lo ancho)</span>
          </span>
          <NumberField
            value={stitches}
            onChange={setStitches}
            min={2}
            max={100}
            suffix="pts"
            ariaLabel="puntos en diez centímetros"
            onStep={playClickSound}
          />
        </div>
        <div className="bg-white p-3 rounded-xl border border-[#EAE0D5] space-y-2">
          <span className="text-sm font-bold text-[#4A443F] block">
            <span className="text-[#A67C52]">Vueltas</span> en 10 cm <span className="text-xs font-medium text-[#7D6B5D]">(a lo alto)</span>
          </span>
          <NumberField
            value={rows}
            onChange={setRows}
            min={2}
            max={100}
            suffix="vueltas"
            ariaLabel="vueltas en diez centímetros"
            onStep={playClickSound}
          />
        </div>
      </div>

      {/* Nombre (auto, editable) */}
      <div className="space-y-1.5">
        <label htmlFor="muestra-name" className="block text-sm font-bold text-[#4A443F]">
          Nombre de la muestra <span className="text-xs font-medium text-[#7D6B5D]">(se completa solo, podés cambiarlo)</span>
        </label>
        <input
          id="muestra-name"
          type="text"
          value={displayedName}
          onChange={(e) => { setName(e.target.value); setNameTouched(true); }}
          className="w-full h-11 px-3 text-base font-semibold rounded-lg bg-white border border-[#D5C7B8] text-[#4A443F] focus-visible:outline-hidden focus:border-[#A67C52]"
        />
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 py-3 rounded-xl bg-[#A67C52] hover:bg-[#8D653E] text-white font-bold text-sm flex justify-center items-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>{initial ? 'Guardar cambios' : 'Guardar muestra'}</span>
        </button>
        {showCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="py-3 px-4 rounded-xl bg-white hover:bg-gray-50 text-[#7D6B5D] font-bold text-sm border border-[#D5C7B8] flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Cancelar</span>
          </button>
        )}
      </div>
    </div>
  );
}
