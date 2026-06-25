import React, { useState } from 'react';
import { Plus, Minus, HelpCircle, AlertCircle, Compass, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { playClickSound } from './AudioFeedback';

export default function DecreaseCalculator() {
  const [startStitches, setStartStitches] = useState(80);
  const [endStitches, setEndStitches] = useState(60);

  const adjustStart = (amount: number) => {
    playClickSound();
    setStartStitches(prev => Math.max(2, prev + amount));
  };

  const adjustEnd = (amount: number) => {
    playClickSound();
    setEndStitches(prev => Math.max(2, prev + amount));
  };

  const getCalculationResult = () => {
    if (startStitches === endStitches) {
      return {
        type: 'equal',
        message: 'No necesitas hacer ningún cambio. ¡Mantén el mismo número de puntos!',
        details: []
      };
    }

    if (startStitches > endStitches) {
      // DECREASE
      const diff = startStitches - endStitches;
      
      // Each decrease takes 2 stitches. We cannot decrease more than half of the stitches.
      if (diff > Math.floor(startStitches / 2)) {
        return {
          type: 'error',
          message: `¡Cuidado! Quieres disminuir demasiados puntos (${diff}) de una sola vez.`,
          details: [
            `Tienes ${startStitches} puntos, y para quedar con ${endStitches} tendrías que disminuir ${diff} puntos.`,
            'Cada disminución junta 2 puntos en uno. No puedes disminuir más de la mitad de tus puntos actuales en una sola hilera.',
            'Te sugerimos realizar las disminuciones distribuidas en 2 o más vueltas distintas.'
          ]
        };
      }

      // Division
      // A / D tells us how many stitches per decrease group
      const groupSize = Math.floor(startStitches / diff);
      const remainder = startStitches % diff;
      
      // Traditional neat knitting pattern edge:
      // We divide remainder by 2 to leave equal stitches at the start and end of the row.
      const edge = Math.floor(remainder / 2);
      const leftover = remainder % 2;

      const detailsVec: string[] = [];
      detailsVec.push(`Total de disminuciones necesarias: ${diff} puntos.`);

      if (groupSize === 2) {
        // Special case: we are decreasing almost every other stitch!
        detailsVec.push(`Fórmula recomendada:`);
        if (edge > 0) {
          detailsVec.push(`- Teje ${edge} puntos al principio.`);
        }
        detailsVec.push(`- Teje juntas todas las parejas de puntos que siguen (${diff} disminuciones seguidas).`);
        if (edge + leftover > 0) {
          detailsVec.push(`- Teje ${edge + leftover} puntos simples al final de la hilera.`);
        }
      } else {
        const knitCount = groupSize - 2; // Subtract those 2 used for decreases
        detailsVec.push(`Instrucciones simplificadas para tu hilera:`);
        
        let instructionText = '';
        if (edge > 0) {
          instructionText += `Teje ${edge} pts. `;
        }
        
        instructionText += `Repite ${diff} veces la secuencia: [Teje ${knitCount} pts simples, luego teje 2 puntos juntos].`;
        
        if (edge + leftover > 0) {
          instructionText += ` Al final, teje los ${edge + leftover} pts restantes.`;
        }

        detailsVec.push(instructionText);
      }

      return {
        type: 'decrease',
        message: `Para disminuir de ${startStitches} a ${endStitches} puntos:`,
        diff,
        details: detailsVec
      };

    } else {
      // INCREASE
      const diff = endStitches - startStitches;
      
      // Spacing of increases
      // We want to make diff increases evenly over startStitches.
      const groupSize = Math.floor(startStitches / diff);
      const remainder = startStitches % diff;
      const edge = Math.floor(remainder / 2);
      const leftover = remainder % 2;

      const detailsVec: string[] = [];
      detailsVec.push(`Total de aumentos necesarios: ${diff} puntos.`);
      
      if (groupSize < 1) {
        // Extreme increase
        detailsVec.push(`¡La cantidad de aumentos es muy alta! Te sugerimos hacer los aumentos de forma repartida en varias hileras.`);
      } else {
        const knitCount = groupSize;
        let instructionText = '';
        if (edge > 0) {
          instructionText += `Teje ${edge} pts. `;
        }
        
        instructionText += `Repite ${diff} veces la secuencia: [Teje ${knitCount} pts simples, haz 1 aumento (ej: tejiendo dos veces el mismo punto o levantando hebra)].`;
        
        if (edge + leftover > 0) {
          instructionText += ` Al final, teje los ${edge + leftover} pts restantes.`;
        }
        
        detailsVec.push(`Fórmula recomendada:`);
        detailsVec.push(instructionText);
      }

      return {
        type: 'increase',
        message: `Para aumentar de ${startStitches} a ${endStitches} puntos de forma pareja:`,
        diff,
        details: detailsVec
      };
    }
  };

  const result = getCalculationResult();

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
      
      {/* INPUT FORM BLOCK */}
      <div className="md:col-span-5 bg-white p-6 rounded-2xl shadow-xs border border-[#EAE0D5] space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <Compass className="w-5 h-5 text-[#A67C52]" />
          <h3 className="font-serif font-bold text-lg text-[#4A443F]">Dar forma al tejido</h3>
        </div>

        <p className="text-xs text-[#7D6B5D] leading-relaxed font-medium">
          Usa esta calculadora para distribuir aumentos o disminuciones de manera matemáticamente perfecta a lo largo de una hilera, logrando que el tejido no se deforme ni quede asimétrico.
        </p>

        {/* Start Stitches Input */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#7D6B5D]">
            ¿Cuántos puntos tienes hoy en la aguja?
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => adjustStart(-5)}
              className="w-10 h-10 rounded-lg bg-[#F7F1E9] border border-[#D5C7B8] flex items-center justify-center font-bold text-sm text-[#4A443F] active:scale-95 cursor-pointer hover:bg-[#EAE0D5] transition-colors"
            >
              -5
            </button>
            <button
              onClick={() => adjustStart(-1)}
              className="w-10 h-10 rounded-lg bg-[#F7F1E9] border border-[#D5C7B8] flex items-center justify-center font-bold text-sm text-[#4A443F] active:scale-95 cursor-pointer hover:bg-[#EAE0D5] transition-colors"
            >
              -1
            </button>

            <input
              type="number"
              value={startStitches}
              onChange={(e) => setStartStitches(Math.max(1, parseInt(e.target.value) || 0))}
              className="flex-1 h-11 text-center font-bold text-base rounded-xl bg-white border border-[#D5C7B8] focus:border-[#A67C52] focus:outline-hidden text-[#4A443F]"
            />

            <button
              onClick={() => adjustStart(1)}
              className="w-10 h-10 rounded-lg bg-[#F7F1E9] border border-[#D5C7B8] flex items-center justify-center font-bold text-sm text-[#4A443F] active:scale-95 cursor-pointer hover:bg-[#EAE0D5] transition-colors"
            >
              +1
            </button>
            <button
              onClick={() => adjustStart(5)}
              className="w-10 h-10 rounded-lg bg-[#F7F1E9] border border-[#D5C7B8] flex items-center justify-center font-bold text-sm text-[#4A443F] active:scale-95 cursor-pointer hover:bg-[#EAE0D5] transition-colors"
            >
              +5
            </button>
          </div>
        </div>

        {/* End Stitches Input */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#7D6B5D]">
            ¿Con cuántos puntos quieres terminar?
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => adjustEnd(-5)}
              className="w-10 h-10 rounded-lg bg-[#F7F1E9] border border-[#D5C7B8] flex items-center justify-center font-bold text-sm text-[#4A443F] active:scale-95 cursor-pointer hover:bg-[#EAE0D5] transition-colors"
            >
              -5
            </button>
            <button
              onClick={() => adjustEnd(-1)}
              className="w-10 h-10 rounded-lg bg-[#F7F1E9] border border-[#D5C7B8] flex items-center justify-center font-bold text-sm text-[#4A443F] active:scale-95 cursor-pointer hover:bg-[#EAE0D5] transition-colors"
            >
              -1
            </button>

            <input
              type="number"
              value={endStitches}
              onChange={(e) => setEndStitches(Math.max(1, parseInt(e.target.value) || 0))}
              className="flex-1 h-11 text-center font-bold text-base rounded-xl bg-white border border-[#D5C7B8] focus:border-[#A67C52] focus:outline-hidden text-[#4A443F]"
            />

            <button
              onClick={() => adjustEnd(1)}
              className="w-10 h-10 rounded-lg bg-[#F7F1E9] border border-[#D5C7B8] flex items-center justify-center font-bold text-sm text-[#4A443F] active:scale-95 cursor-pointer hover:bg-[#EAE0D5] transition-colors"
            >
              +1
            </button>
            <button
              onClick={() => adjustEnd(5)}
              className="w-10 h-10 rounded-lg bg-[#F7F1E9] border border-[#D5C7B8] flex items-center justify-center font-bold text-sm text-[#4A443F] active:scale-95 cursor-pointer hover:bg-[#EAE0D5] transition-colors"
            >
              +5
            </button>
          </div>
        </div>

        {/* Helpful knitting icon block */}
        <div className="p-3.5 bg-white rounded-xl border border-[#EAE0D5] flex items-center gap-2.5 text-[11px] text-[#7D6B5D] font-medium leading-relaxed">
          <span className="text-xl">💡</span>
          <p>
            Al dejar los aumentos o disminuciones lo más separados posible de los bordes extremos, conseguirás una costura impecable si luego tienes que unir partes de la prenda.
          </p>
        </div>

      </div>

      {/* RESULTS DISPLAY BLOCK */}
      <div className="md:col-span-7 space-y-4">
        
        {result.type === 'error' ? (
          <div className="bg-[#FDEDEC] border-2 border-[#F2D7D5] p-6 rounded-2xl space-y-3">
            <div className="flex items-center gap-2.5 text-red-700">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h4 className="font-serif font-bold text-lg">{result.message}</h4>
            </div>
            <ul className="list-disc list-inside text-xs text-red-900 space-y-1 pl-1 font-medium">
              {result.details.map((detail, idx) => (
                <li key={idx} className="leading-relaxed">{detail}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-[0_10px_30px_rgba(166,124,82,0.05)] border border-[#EAE0D5] space-y-5">
            
            {/* Header styled depending on change */}
            <div className="flex items-center gap-3">
              {result.type === 'decrease' ? (
                <div className="w-12 h-12 rounded-full bg-[#F7F1E9] text-[#A67C52] flex items-center justify-center">
                  <ArrowDownCircle className="w-7 h-7" />
                </div>
              ) : result.type === 'increase' ? (
                <div className="w-12 h-12 rounded-full bg-[#EAE8E2] text-[#7D6B5D] flex items-center justify-center">
                  <ArrowUpCircle className="w-7 h-7" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#FDFBF7] text-[#A67C52] border border-[#EAE0D5] flex items-center justify-center">
                  <Plus className="w-6 h-6" />
                </div>
              )}

              <div>
                <span className="text-[10px] font-bold text-[#7D6B5D]">Cálculo matemático</span>
                <h4 className="font-serif font-bold text-[#4A443F] text-lg leading-tight">
                  {result.message}
                </h4>
              </div>
            </div>

            {/* Main instructions container */}
            <div className="space-y-3 pt-3 border-t border-[#EAE0D5]">
              {result.details.map((detail, idx) => {
                const isInstruction = detail.includes('Teje') || detail.includes('Secuencia') || detail.includes('Repite');
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl leading-relaxed text-sm ${
                      isInstruction 
                        ? 'bg-[#F7F1E9] border border-[#D5C7B8] text-[#4A443F] font-bold text-base shadow-xs' 
                        : 'text-[#7D6B5D] font-bold'
                    }`}
                  >
                    {isInstruction && (
                      <span className="text-xl inline-block mr-1.5 float-left mt-0.5">📖</span>
                    )}
                    {detail}
                  </div>
                );
              })}
            </div>

            {/* Step instruction illustration for beginners */}
            <div className="p-4 bg-[#FDFBF7] border border-[#EAE0D5] rounded-xl space-y-2">
              <h5 className="text-xs font-bold text-[#7D6B5D] flex items-center gap-1.5 font-serif">
                <HelpCircle className="w-3.5 h-3.5 text-[#A67C52]" />
                ¿Qué significa cada instrucción en español?
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#7D6B5D]">
                <div className="p-2.5 bg-white rounded-lg border border-[#EAE0D5]">
                  <strong className="text-[#A67C52] block mb-0.5">Tejer 2 puntos juntos:</strong>
                  Inserta la aguja derecha en dos puntos de la aguja izquierda a la vez y téjelos como si fuesen uno solo. Disminuye 1 punto.
                </div>
                <div className="p-2.5 bg-white rounded-lg border border-[#EAE0D5]">
                  <strong className="text-[#7D6B5D] block mb-0.5">Hacer un aumento:</strong>
                  Teje un punto normalmente sin soltarlo, luego teje la parte trasera del mismo punto antes de deslizarlo fuera. Aumenta 1 punto.
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
