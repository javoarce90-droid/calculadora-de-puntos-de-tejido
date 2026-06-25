import React, { useState } from 'react';

// Import our beautiful custom generated illustrations
import sweaterImg from '../assets/images/wool_sweater_illustration_1781102174714.png';
import beanieImg from '../assets/images/wool_beanie_illustration_1781102186223.png';
import scarfImg from '../assets/images/wool_scarf_illustration_1781102197089.png';
import blanketImg from '../assets/images/wool_blanket_illustration_1781102206108.png';
import genericImg from '../assets/images/wool_generic_illustration_1781102215239.png';

const ILLUSTRATION_MAP: Record<string, string> = {
  sweater: sweaterImg,
  beanie: beanieImg,
  scarf: scarfImg,
  blanket: blanketImg,
  custom: genericImg,
};

interface BlueprintProps {
  presetId: string;
  targetWidth: number;
  targetHeight: number;
  calculatedStitches: number;
  calculatedRows: number;
  gaugeRows: number;
}

export default function InteractiveYarnBlueprint({
  presetId,
  targetWidth,
  targetHeight,
  calculatedStitches,
  calculatedRows,
  gaugeRows,
}: BlueprintProps) {
  const [viewMode, setViewMode] = useState<'blueprint' | 'illustration'>('blueprint');

  // Helper calculations for specific presets
  const heightToSisa = Math.round(targetHeight * 0.65);
  const heightOfSisa = Math.max(5, targetHeight - heightToSisa);
  const rowsToSisa = Math.round((heightToSisa * gaugeRows) / 10);
  const rowsOfSisa = Math.max(1, calculatedRows - rowsToSisa);
  const sisaDecreases = Math.max(2, Math.round(calculatedStitches * 0.08));

  const heightElastico = 4; // 4 cm of ribbing
  const rowsElastico = Math.round((heightElastico * gaugeRows) / 10);
  const rowsCuerpo = Math.round(((targetHeight - heightElastico) * gaugeRows) / 10);

  // Render SVG based on selected preset
  const renderSvg = () => {
    switch (presetId) {
      case 'sweater':
        return (
          <svg viewBox="0 0 200 180" className="w-full max-w-[220px] h-auto drop-shadow-xs" aria-label="Dibujo del diseño de Saco/Suéter con sisa">
            {/* Background Grid */}
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#F1ECE6" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" rx="16" />
            
            {/* Sweater Back Layout */}
            {/* Shoulders width: ~80 wide. Underarms sisa inset. Bottom waist: 110 wide */}
            {/* Left side: x=45. Right side: x=155. Sisa indentation: inset to x=58 and x=142 */}
            <path
              d="M 45,150 L 45,85 C 45,85 55,85 58,80 C 58,80 58,60 58,45 L 80,45 C 80,45 88,52 100,52 C 112,52 120,45 120,45 L 142,45 C 142,60 142,80 142,80 C 145,85 155,85 155,85 L 155,150 Z"
              fill="#FDFBF7"
              stroke="#A67C52"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Ribbing cuffs details */}
            <line x1="45" y1="144" x2="155" y2="144" stroke="#D5C7B8" strokeWidth="1.5" strokeDasharray="2 2" />
            
            {/* Dotted dimension indicator lines */}
            {/* Width arrow indicator */}
            <line x1="45" y1="160" x2="155" y2="160" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="45" y1="156" x2="45" y2="164" stroke="#3B82F6" strokeWidth="1" />
            <line x1="155" y1="156" x2="155" y2="164" stroke="#3B82F6" strokeWidth="1" />

            {/* Height total indicator */}
            <line x1="30" y1="45" x2="30" y2="150" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="26" y1="45" x2="34" y2="45" stroke="#3B82F6" strokeWidth="1" />
            <line x1="26" y1="150" x2="34" y2="150" stroke="#3B82F6" strokeWidth="1" />

            {/* Sisa limit indicator line */}
            <line x1="58" y1="80" x2="142" y2="80" stroke="#EAE0D5" strokeWidth="1.5" strokeDasharray="2 2" />

            {/* Interactive Numbered circles (like the input image) */}
            {/* ① Ancho hombro */}
            <circle cx="100" cy="38" r="9" fill="#3B82F6" className="animate-pulse" />
            <text x="100" y="41.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">1</text>

            {/* ② Ancho pecho */}
            <circle cx="100" cy="110" r="9" fill="#3B82F6" />
            <text x="100" y="113.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">2</text>

            {/* ③ Largo de prenda */}
            <circle cx="20" cy="95" r="9" fill="#3B82F6" />
            <text x="20" y="98.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">3</text>

            {/* ④ Disminuciones de Sisa */}
            <circle cx="150" cy="68" r="9" fill="#3B82F6" />
            <text x="150" y="71.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">4</text>
          </svg>
        );

      case 'beanie':
        return (
          <svg viewBox="0 0 200 180" className="w-full max-w-[220px] h-auto drop-shadow-xs" aria-label="Dibujo de diseño del Gorro">
            <rect width="100%" height="100%" fill="none" rx="16" />
            <path
              d="M 50,140 C 50,55 150,55 150,140 Z"
              fill="#FDFBF7"
              stroke="#A67C52"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Beanie Pompon */}
            <circle cx="100" cy="46" r="12" fill="#EAE0D5" stroke="#A67C52" strokeWidth="1.5" strokeDasharray="2 2" />
            
            {/* Pretina folded cover */}
            <rect x="46" y="125" width="108" height="20" rx="4" fill="#F7F1E9" stroke="#A67C52" strokeWidth="2" />
            <line x1="60" y1="125" x2="60" y2="145" stroke="#D5C7B8" strokeWidth="1.5" />
            <line x1="80" y1="125" x2="80" y2="145" stroke="#D5C7B8" strokeWidth="1.5" />
            <line x1="100" y1="125" x2="100" y2="145" stroke="#D5C7B8" strokeWidth="1.5" />
            <line x1="120" y1="125" x2="120" y2="145" stroke="#D5C7B8" strokeWidth="1.5" />
            <line x1="140" y1="125" x2="140" y2="145" stroke="#D5C7B8" strokeWidth="1.5" />

            {/* Dotted lines */}
            <line x1="46" y1="155" x2="154" y2="155" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="35" y1="46" x2="35" y2="145" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />

            {/* Blue circles indicators */}
            {/* ① Ancho base / circunf */}
            <circle cx="100" cy="160" r="9" fill="#3B82F6" />
            <text x="100" y="163.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">1</text>

            {/* ② Pretina */}
            <circle cx="100" cy="135" r="9" fill="#3B82F6" />
            <text x="100" y="138.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">2</text>

            {/* ③ Largo de gorro */}
            <circle cx="25" cy="95" r="9" fill="#3B82F6" />
            <text x="25" y="98.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">3</text>
          </svg>
        );

      case 'scarf':
        return (
          <svg viewBox="0 0 200 180" className="w-full max-w-[220px] h-auto drop-shadow-xs" aria-label="Dibujo del diseño de Bufanda Clásica">
            <rect width="100%" height="100%" fill="none" rx="16" />
            
            {/* Scarf flat representation */}
            <path
              d="M 65,30 L 135,30 L 135,145 L 65,145 Z"
              fill="#FDFBF7"
              stroke="#A67C52"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            
            {/* Striped patterns on scarf */}
            <rect x="66.5" y="45" width="67" height="15" fill="#F7F1E9" opacity="0.8" />
            <rect x="66.5" y="85" width="67" height="15" fill="#F7F1E9" opacity="0.8" />
            <rect x="66.5" y="120" width="67" height="15" fill="#F7F1E9" opacity="0.8" />

            {/* Fringe details at bottom */}
            <line x1="70" y1="145" x2="70" y2="160" stroke="#7D6B5D" strokeWidth="2" />
            <line x1="80" y1="145" x2="80" y2="160" stroke="#7D6B5D" strokeWidth="2" />
            <line x1="90" y1="145" x2="90" y2="160" stroke="#7D6B5D" strokeWidth="2" />
            <line x1="100" y1="145" x2="100" y2="160" stroke="#7D6B5D" strokeWidth="2" />
            <line x1="110" y1="145" x2="110" y2="160" stroke="#7D6B5D" strokeWidth="2" />
            <line x1="120" y1="145" x2="120" y2="160" stroke="#7D6B5D" strokeWidth="2" />
            <line x1="130" y1="145" x2="130" y2="160" stroke="#7D6B5D" strokeWidth="2" />

            {/* Dotted lines */}
            <line x1="65" y1="20" x2="135" y2="20" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="50" y1="30" x2="50" y2="145" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />

            {/* Blue circles indicators */}
            {/* ① Ancho bufanda */}
            <circle cx="100" cy="18" r="9" fill="#3B82F6" />
            <text x="100" y="21.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">1</text>

            {/* ② Largo bufanda */}
            <circle cx="40" cy="85" r="9" fill="#3B82F6" />
            <text x="40" y="88.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">2</text>
          </svg>
        );

      case 'blanket':
        return (
          <svg viewBox="0 0 200 180" className="w-full max-w-[220px] h-auto drop-shadow-xs" aria-label="Dibujo del diseño de Manta">
            <rect width="100%" height="100%" fill="none" rx="16" />
            
            {/* Square Blanket */}
            <rect
              x="45"
              y="35"
              width="110"
              height="110"
              rx="12"
              fill="#FDFBF7"
              stroke="#A67C52"
              strokeWidth="2.5"
            />
            {/* Beautiful interior border frame */}
            <rect
              x="53"
              y="43"
              width="94"
              height="94"
              rx="8"
              fill="none"
              stroke="#D5C7B8"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Heart or cozy design in the middle */}
            <text x="100" y="98" textAnchor="middle" className="text-3xl select-none" opacity="0.3">👶</text>

            {/* Dotted dimension indicator lines */}
            <line x1="45" y1="22" x2="155" y2="22" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="30" y1="35" x2="30" y2="145" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />

            {/* Blue circles indicators */}
            {/* ① Ancho manta */}
            <circle cx="100" cy="20" r="9" fill="#3B82F6" />
            <text x="100" y="23.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">1</text>

            {/* ② Altura o largo manta */}
            <circle cx="20" cy="90" r="9" fill="#3B82F6" />
            <text x="20" y="93.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">2</text>
          </svg>
        );

      default:
        // Custom or measures fallback
        return (
          <svg viewBox="0 0 200 180" className="w-full max-w-[220px] h-auto drop-shadow-xs" aria-label="Dibujo de Medidas Libres">
            <rect width="100%" height="100%" fill="none" rx="16" />
            
            {/* Standard Rectangle shape */}
            <rect
              x="55"
              y="35"
              width="90"
              height="110"
              rx="8"
              fill="#FDFBF7"
              stroke="#A67C52"
              strokeWidth="2.5"
            />
            <line x1="55" y1="35" x2="145" y2="145" stroke="#EAE0D5" strokeWidth="1" strokeDasharray="2 2" />

            {/* Dotted lines */}
            <line x1="55" y1="20" x2="145" y2="20" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="40" y1="35" x2="40" y2="145" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 3" />

            {/* Blue circles indicators */}
            {/* ① Ancho */}
            <circle cx="100" cy="18" r="9" fill="#3B82F6" />
            <text x="100" y="21.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">1</text>

            {/* ② Alto */}
            <circle cx="28" cy="90" r="9" fill="#3B82F6" />
            <text x="28" y="93.5" textAnchor="middle" fill="white" className="text-[10px] font-bold font-sans">2</text>
          </svg>
        );
    }
  };

  // Render the numbered Legend on the right side
  const renderLegend = () => {
    switch (presetId) {
      case 'sweater':
        return (
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-[#4A443F] border-b border-[#F3EDE6] pb-1.5 uppercase tracking-wide">
              Estructura de la Prenda (Espalda)
            </h4>
            <ul className="space-y-3 font-sans text-xs text-[#625345]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Ancho de Costuras (Hombros)</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Ancho recomendado de hombros: ~{Math.round(targetWidth * 0.75)} cm de sisa a cuello.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Ancho de Pecho (Axila a Axila)</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Medida: <strong>{targetWidth} cm</strong>. Monta un total de <strong className="text-[#A67C52]">{calculatedStitches} puntos</strong>.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Largo de Prenda (Largo Total)</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Largo total: <strong>{targetHeight} cm</strong>. Completa un total de <strong className="text-[#7D6B5D]">{calculatedRows} vueltas</strong>.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">4</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Formación del Cavado de la Sisa</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Teje recto <strong>{heightToSisa} cm</strong> ({rowsToSisa} vueltas). Luego disminuye <strong className="text-red-500">-{sisaDecreases} puntos</strong> en cada lado y completa <strong>{heightOfSisa} cm</strong> ({rowsOfSisa} v) más hasta llegar al hombro.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        );

      case 'beanie':
        return (
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-[#4A443F] border-b border-[#F3EDE6] pb-1.5 uppercase tracking-wide">
              Estructura del Gorro
            </h4>
            <ul className="space-y-3 font-sans text-xs text-[#625345]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Contorno de Base / Circunferencia</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Ancho sugerido extendido: <strong>{targetWidth} cm</strong>. Debes montar <strong className="text-[#A67C52]">{calculatedStitches} puntos</strong>.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Pretina o Elástico de Ajuste</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Teje <strong>{heightElastico} cm</strong> en punto elástico 1x1 o 2x2. Equivale a <strong className="text-[#7D6B5D]">{rowsElastico} vueltas</strong>.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Altura del Cuerpo y Coronilla</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Teje recto el cuerpo por <strong>{targetHeight - heightElastico} cm</strong> ({rowsCuerpo} vueltas), luego realiza disminuciones progresivas en la coronilla hasta cerrar.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        );

      case 'scarf':
        return (
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-[#4A443F] border-b border-[#F3EDE6] pb-1.5 uppercase tracking-wide">
              Estructura de la Bufanda
            </h4>
            <ul className="space-y-3 font-sans text-xs text-[#625345]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Ancho Seleccionado</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Ancho: <strong>{targetWidth} cm</strong>. Equivale a montar <strong className="text-[#A67C52]">{calculatedStitches} puntos</strong> de inicio.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Largo o Altura de la Bufanda</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Largo total: <strong>{targetHeight} cm</strong>. Deberás tejer un total de <strong className="text-[#7D6B5D]">{calculatedRows} hileras o vueltas</strong>.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        );

      case 'blanket':
        return (
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-[#4A443F] border-b border-[#F3EDE6] pb-1.5 uppercase tracking-wide">
              Estructura de la Manta
            </h4>
            <ul className="space-y-3 font-sans text-xs text-[#625345]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Ancho de la Manta</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Ancho deseado: <strong>{targetWidth} cm</strong>. Requiere montar <strong className="text-[#A67C52]">{calculatedStitches} puntos</strong>.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Alto o Largo Total de Retícula</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Largo deseado: <strong>{targetHeight} cm</strong>. Teje un total de <strong className="text-[#7D6B5D]">{calculatedRows} vueltas</strong> regulares.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        );

      default:
        return (
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-[#4A443F] border-b border-[#F3EDE6] pb-1.5 uppercase tracking-wide">
              Estructura de Medidas Propias
            </h4>
            <ul className="space-y-3 font-sans text-xs text-[#625345]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Ancho Deseado</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Medida de ancho: <strong>{targetWidth} cm</strong>. Deberás iniciar montando <strong className="text-[#A67C52]">{calculatedStitches} puntos</strong>.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <div>
                  <span className="font-bold text-[#4A443F] block">Alto Deseado</span>
                  <p className="text-[11px] text-[#7D6B5D]">
                    Medida de altura: <strong>{targetHeight} cm</strong>. Requiere tejer un total de <strong className="text-[#7D6B5D]">{calculatedRows} vueltas</strong>.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        );
    }
  };

  return (
    <div className="bg-[#FAF7F2] p-4.5 rounded-[20px] border border-[#EAE0D5] transition-all grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
      <div className="sm:col-span-5 flex flex-col items-center bg-white p-3.5 rounded-2xl border border-[#EAE0D5]/60 shadow-xs">
        {/* View Mode Toggle Button group */}
        <div className="flex bg-[#F7F1E9] p-0.5 rounded-full border border-[#D5C7B8]/60 text-[10px] font-bold w-full max-w-[170px] mb-3">
          <button
            type="button"
            onClick={() => setViewMode('blueprint')}
            className={`flex-1 py-1 rounded-full text-center transition-all cursor-pointer ${
              viewMode === 'blueprint'
                ? 'bg-[#A67C52] text-white shadow-xs'
                : 'text-[#7D6B5D] hover:text-[#4A443F]'
            }`}
          >
            Esquema
          </button>
          <button
            type="button"
            onClick={() => setViewMode('illustration')}
            className={`flex-1 py-1 rounded-full text-center transition-all cursor-pointer ${
              viewMode === 'illustration'
                ? 'bg-[#A67C52] text-white shadow-xs'
                : 'text-[#7D6B5D] hover:text-[#4A443F]'
            }`}
          >
            Ilustración
          </button>
        </div>

        {viewMode === 'blueprint' ? (
          renderSvg()
        ) : (
          <div className="relative w-full max-w-[200px] aspect-square rounded-xl overflow-hidden border border-[#D5C7B8]/60 bg-white flex items-center justify-center p-1.5 shadow-inner">
            <img
              src={ILLUSTRATION_MAP[presetId] || ILLUSTRATION_MAP.custom}
              alt={`Ilustración de prenda: ${presetId}`}
              className="w-full h-full object-contain rounded-lg"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
      </div>
      <div className="sm:col-span-7">
        {renderLegend()}
      </div>
    </div>
  );
}
