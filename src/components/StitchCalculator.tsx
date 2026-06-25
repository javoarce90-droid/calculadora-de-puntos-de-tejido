import React, { useState, useEffect } from 'react';
import { Gauge, Project } from '../types';
import InteractiveYarnBlueprint from './InteractiveYarnBlueprint';
import { Ruler, Info, Plus, Minus, ArrowRight, CheckCircle2, ChevronRight, Activity, Sparkles, Loader2 } from 'lucide-react';
import { playSuccessChime, playClickSound } from './AudioFeedback';
import { motion, AnimatePresence } from 'motion/react';

// @ts-ignore
import castOnImage from '../assets/images/cast_on_guide_1781096249444.png';
// @ts-ignore
import rowsImage from '../assets/images/rows_guide_1781096261672.png';

interface StitchCalculatorProps {
  onSendToCounter: (
    name: string,
    targetRows: number,
    targetStitches: number,
    gauge: Gauge,
    presetId: string,
    targetWidth: number,
    targetHeight: number
  ) => void;
}

// Preset designs for simple selector buttons
interface Preset {
  id: string;
  name: string;
  genericName: string;
  icon: string;
  defaultWidth: number;
  defaultHeight: number;
}

const PRESETS: Preset[] = [
  { id: 'scarf', name: 'Bufanda clásica', genericName: 'Bufanda', icon: '🧣', defaultWidth: 20, defaultHeight: 150 },
  { id: 'beanie', name: 'Gorro adulto', genericName: 'Gorro', icon: '👒', defaultWidth: 52, defaultHeight: 22 },
  { id: 'blanket', name: 'Manta de bebé', genericName: 'Manta', icon: '👶', defaultWidth: 80, defaultHeight: 90 },
  { id: 'sweater', name: 'Saco / suéter (espalda)', genericName: 'Suéter', icon: '🧥', defaultWidth: 50, defaultHeight: 60 },
  { id: 'custom', name: 'Medidas propias', genericName: 'Medidas propias', icon: '📏', defaultWidth: 30, defaultHeight: 40 },
];

export default function StitchCalculator({ onSendToCounter }: StitchCalculatorProps) {
  // Gauge (Muestra) state: stitches/rows in 10x10 cm
  const [gaugeStitches, setGaugeStitches] = useState(20);
  const [gaugeRows, setGaugeRows] = useState(28);

  // Toggle instructions helper
  const [showInstructions, setShowInstructions] = useState(false);

  // Desired Project Dimensions state
  const [targetWidth, setTargetWidth] = useState(20);
  const [targetHeight, setTargetHeight] = useState(150);
  const [selectedPreset, setSelectedPreset] = useState<string>('scarf');
  const [isCalculated, setIsCalculated] = useState(true);

  // Color picker for virtual gauge swatch
  const [swatchColor, setSwatchColor] = useState<'rose' | 'amber' | 'sage' | 'blue'>('rose');

  // Custom project title when sending to counter
  const [projectTitle, setProjectTitle] = useState('');

  // V2 AI calculation states
  const [calculationMode, setCalculationMode] = useState<'manual' | 'ai'>('manual');
  const [aiPrompt, setAiPrompt] = useState('');

  // Analyze aiPrompt to guide the user in real-time
  const promptAnalysis = React.useMemo(() => {
    const text = aiPrompt.toLowerCase().trim();
    if (!text) {
      return {
        hasMeasurements: false,
        hasGauge: false,
        isShort: true,
        detectedType: 'unknown' as 'manta' | 'gorro' | 'bufanda' | 'sweater' | 'unknown'
      };
    }

    // Check measurements: contains numbers followed by cm or words like ancho, alto, largo, x (e.g. 80x80)
    const hasCm = /\b\d+\s*(cm|centímetro|centimetro|pulg|inch|metro|mt)/i.test(text);
    const hasXPattern = /\b\d+\s*x\s*\d+/i.test(text);
    const hasAnchoAlto = /ancho|alto|largo|dimension|talla/i.test(text);
    const hasMeasurements = hasCm || hasXPattern || (hasAnchoAlto && /\d+/.test(text));

    // Check gauge sample or yarn specifications
    const hasGaugeWord = /muestra|tensión|tension/i.test(text);
    const hasStitchRowWords = /(punto|pts|fila|hilera|vuelta|mide|entran|dieron)\b/i.test(text);
    const hasYarnStuff = /lana|hilo|algodón|algodon|cashmere|hebra|grosor|aguja/i.test(text);
    const hasGauge = hasGaugeWord || hasStitchRowWords || hasYarnStuff;

    // Detect type of garment they want to make
    let detectedType: 'manta' | 'gorro' | 'bufanda' | 'sweater' | 'unknown' = 'unknown';
    if (/manta|cuna|cobija|colcha|afghan|cobertor/i.test(text)) {
      detectedType = 'manta';
    } else if (/gorro|boina|beanie|cofia|sombrero|bina/i.test(text)) {
      detectedType = 'gorro';
    } else if (/bufanda|cuello|chal|pashmina|bufandon|bufandón/i.test(text)) {
      detectedType = 'bufanda';
    } else if (/sueter|suéter|saco|sweater|chaleco|buzo|cardigan|saquito|cárdigan/i.test(text)) {
      detectedType = 'sweater';
    }

    return {
      hasMeasurements,
      hasGauge,
      isShort: text.length < 15,
      detectedType
    };
  }, [aiPrompt]);

  const appendToPrompt = (textToAppend: string) => {
    setAiPrompt((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return textToAppend;
      return `${trimmed} ${textToAppend}`;
    });
    playClickSound();
  };
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiLoadingStep, setAiLoadingStep] = useState(0);
  const [aiError, setAiError] = useState<string | null>(null);
  const [hasAiResponded, setHasAiResponded] = useState(false);
  
  // Progressive disclosure triggers to avoid cognitive overload
  const [showPresetIdeas, setShowPresetIdeas] = useState(false);
  const [showAssistantDetails, setShowAssistantDetails] = useState(false);
  const [showColorSelector, setShowColorSelector] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [showTensionSecret, setShowTensionSecret] = useState(false);
  
  // Store AI Recommendation context if any
  const [aiRecommendation, setAiRecommendation] = useState<{
    recommendedNeedles: string;
    recommendedYarn: string;
    recommendedTechnique: string;
    creativeAdvice: string;
  } | null>(null);

  // Auto transition of cute AI loading slogans
  useEffect(() => {
    let timer: any;
    if (isAiLoading) {
      timer = setInterval(() => {
        setAiLoadingStep((prev) => (prev + 1) % 5);
      }, 2500);
    }
    return () => clearInterval(timer);
  }, [isAiLoading]);

  // Cute phrases to show the user
  const loadingPhrases = [
    "Acariciando los ovillos de lana pura... 🐑",
    "Midiendo el largo con dulce amor de abuela... 📏",
    "Alineando las dos agujas de madera... 🪡",
    "Formulando tu receta perfecta de puntos... ✨",
    "Espolvoreando magia del club de tejido... 🪄"
  ];

  // Call the server endpoint
  const handleAiCalculate = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    setAiLoadingStep(0);
    setAiError(null);
    setHasAiResponded(false);
    try {
      const res = await fetch("/api/yarn/calculate-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      if (!res.ok) {
        throw new Error("La Tejedora AI está descansando. ¿Podrías intentar nuevamente en un momento?");
      }
      const data = await res.json();
      
      if (data.projectName) setProjectTitle(data.projectName);
      if (data.gaugeStitches) setGaugeStitches(Number(data.gaugeStitches) || 20);
      if (data.gaugeRows) setGaugeRows(Number(data.gaugeRows) || 28);
      if (data.targetWidth) setTargetWidth(Number(data.targetWidth) || 30);
      if (data.targetHeight) setTargetHeight(Number(data.targetHeight) || 40);
      
      // Auto-classify preset based on words if possible
      const textLower = (aiPrompt + " " + data.projectName).toLowerCase();
      if (textLower.includes("sueter") || textLower.includes("saco") || textLower.includes("sweater") || textLower.includes("chaleco") || textLower.includes("buzo") || textLower.includes("saquito")) {
        setSelectedPreset("sweater");
      } else if (textLower.includes("gorro") || textLower.includes("boina") || textLower.includes("cofia") || textLower.includes("beanie")) {
        setSelectedPreset("beanie");
      } else if (textLower.includes("bufanda") || textLower.includes("cuello") || textLower.includes("bufandón")) {
        setSelectedPreset("scarf");
      } else if (textLower.includes("manta") || textLower.includes("colcha") || textLower.includes("cobija") || textLower.includes("bebe")) {
        setSelectedPreset("blanket");
      } else {
        setSelectedPreset("custom");
      }
      
      setAiRecommendation({
        recommendedNeedles: data.recommendedNeedles,
        recommendedYarn: data.recommendedYarn,
        recommendedTechnique: data.recommendedTechnique,
        creativeAdvice: data.creativeAdvice,
      });
      setIsAiLoading(false);
      setHasAiResponded(true);
      playSuccessChime();
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "No pudimos calcular tu receta. Por favor, asegúrate de estar conectado e intenta con palabras sencillas.");
      setIsAiLoading(false);
      setHasAiResponded(false);
    }
  };

  // Auto update title when preset changes
  useEffect(() => {
    // Only auto-update if we are in manual mode (in AI mode, AI provides a beautiful customized title)
    if (calculationMode === 'manual') {
      const presetObj = PRESETS.find(p => p.id === selectedPreset);
      if (presetObj) {
        if (selectedPreset === 'custom') {
          setProjectTitle('Mi proyecto de tejido');
        } else {
          setProjectTitle(`${presetObj.name}`);
        }
      }
    }
  }, [selectedPreset, calculationMode]);

  // Adjust inputs with safe step counters (helps elders avoid keypad popping up)
  const adjustGaugeStitches = (amount: number) => {
    setGaugeStitches(prev => Math.max(5, Math.min(60, prev + amount)));
  };

  const adjustGaugeRows = (amount: number) => {
    setGaugeRows(prev => Math.max(5, Math.min(80, prev + amount)));
  };

  const adjustWidth = (amount: number) => {
    setTargetWidth(prev => Math.max(1, Math.min(400, prev + amount)));
  };

  const adjustHeight = (amount: number) => {
    setTargetHeight(prev => Math.max(1, Math.min(1000, prev + amount)));
  };

  // Handle Preset selection
  const handleSelectPreset = (preset: Preset) => {
    setSelectedPreset(preset.id);
    setTargetWidth(preset.defaultWidth);
    setTargetHeight(preset.defaultHeight);
  };

  // Calculations
  const calculatedStitches = Math.round((targetWidth * gaugeStitches) / 10);
  const calculatedRows = Math.round((targetHeight * gaugeRows) / 10);

  // Detailed Recipe Calculations based on Selected Preset
  const renderDetailedRecipe = () => {
    return (
      <div className="space-y-4">
        {/* Real-time Interactive SVG Schematic Blueprint */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#EAE0D5] space-y-3">
          <div className="flex items-center gap-2 border-b border-[#F3EDE6] pb-2">
            <Ruler className="w-4 h-4 text-[#A67C52]" />
            <h4 className="font-serif font-bold text-[#4A443F] text-[13px] uppercase tracking-wide">Plano de confección interactivo</h4>
          </div>
          <p className="text-[11px] text-[#7D6B5D] leading-relaxed">
            Apoya tu labor sobre una mesa plana y guíate con este esquema interactivo con círculos numerados:
          </p>
          <InteractiveYarnBlueprint
            presetId={selectedPreset}
            targetWidth={targetWidth}
            targetHeight={targetHeight}
            calculatedStitches={calculatedStitches}
            calculatedRows={calculatedRows}
            gaugeRows={gaugeRows}
          />
        </div>
      </div>
    );
  };

  const handleSend = () => {
    onSendToCounter(
      projectTitle || 'Tejido del Alma',
      calculatedRows,
      calculatedStitches,
      { stitches: gaugeStitches, rows: gaugeRows },
      selectedPreset,
      targetWidth,
      targetHeight
    );
    playSuccessChime();
  };

  const isRecipeVisible = true;

  return (
    <div className="space-y-6">
      
      {/* MANUAL TRADITIONAL INPUT MODE */}
      <div className="space-y-6">
          {/* SECTION 1: Tu Muestra de Tensión */}
          <div className="bg-white p-4 md:p-6 rounded-[24px] shadow-[0_10px_30px_rgba(166,124,82,0.03)] border border-[#EAE0D5] space-y-4">
            
            <div>
              <div className="mb-1.5">
                <span className="inline-block px-2.5 py-0.5 bg-[#EAE0D5] rounded-full text-[10px] font-bold text-[#7D6B5D]">
                  Paso 1: tu muestra
                </span>
              </div>
              <h3 className="font-serif font-bold text-xl md:text-2xl text-[#4A443F]">
                Tu muestra de tensión
              </h3>
              <p className="text-xs md:text-sm text-[#7D6B5D] leading-relaxed">
                Teje un <strong>cuadradito de prueba</strong> con tu lana y aguja elegida. Cuenta cuántos <strong>puntos entran a lo ancho</strong> y cuántas <strong>vueltas a lo alto</strong> en 10 centímetros.
              </p>
              
              {/* Expandable How to Measure */}
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => setShowInstructions(!showInstructions)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F7F1E9] hover:bg-[#EAE0D5] text-[#A67C52] text-[11px] font-bold border border-[#EAE0D5] transition-all cursor-pointer select-none"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>{showInstructions ? "Ocultar guía de medición ▲" : "💡 ¿Cómo medir correctamente tu muestra? ▼"}</span>
                </button>
                
                {showInstructions && (
                  <div className="mt-2.5 p-3.5 rounded-xl bg-[#FDFBF7] border border-[#EAE0D5] text-[11px] text-[#7D6B5D] space-y-1.5 leading-relaxed font-sans">
                    <p className="font-bold text-[#4A443F]">Guía fácil para medir tu muestra:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Teje un cuadrado con tu lana de unos <strong>12 cm x 12 cm</strong>.</li>
                      <li>Apóyalo plano sobre una mesa, lavado y seco, sin estirarlo.</li>
                      <li>Con tu cinta métrica, mide exactamente una sección de <strong>10 cm</strong>.</li>
                      <li>Cuenta cuántos puntos entran en esos 10 cm a lo ancho, y cuántas vueltas a lo alto.</li>
                      <li>Anótalos y cárgalos abajo en el Paso 1.</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Stitches Selector in 10 cm */}
              <div className="bg-[#FDFBF7] p-3 rounded-xl border border-[#EAE0D5]">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-[#4A443F]">
                    ¿Cuántos <strong className="text-[#A67C52]">puntos</strong> entran?
                  </span>
                  <span className="text-[10px] text-[#7D6B5D] font-mono font-medium">(horizontal)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustGaugeStitches(-1)}
                    className="w-10 h-10 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center font-bold text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
                  >
                    <Minus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
                  </button>
                  
                  <div className="flex-1 relative">
                    <input
                      type="number"
                      value={gaugeStitches}
                      onChange={(e) => setGaugeStitches(Math.max(2, Math.min(100, parseInt(e.target.value) || 0)))}
                      className="w-full h-10 text-center pr-8 text-sm font-bold rounded-lg bg-white border border-[#D5C7B8] text-[#4A443F] focus:outline-hidden focus:border-[#A67C52]"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#7D6B5D]">pts</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => adjustGaugeStitches(1)}
                    className="w-10 h-10 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center font-bold text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* Rows Selector in 10 cm */}
              <div className="bg-[#FDFBF7] p-3 rounded-xl border border-[#EAE0D5]">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-[#4A443F]">
                    ¿Cuántas <strong className="text-[#A67C52]">vueltas</strong> entran?
                  </span>
                  <span className="text-[10px] text-[#7D6B5D] font-mono font-medium">(vertical)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustGaugeRows(-1)}
                    className="w-10 h-10 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center font-bold text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
                  >
                    <Minus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
                  </button>
                  
                  <div className="flex-1 relative">
                    <input
                      type="number"
                      value={gaugeRows}
                      onChange={(e) => setGaugeRows(Math.max(2, Math.min(100, parseInt(e.target.value) || 0)))}
                      className="w-full h-10 text-center pr-14 text-sm font-bold rounded-lg bg-white border border-[#D5C7B8] text-[#4A443F] focus:outline-hidden focus:border-[#A67C52]"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#7D6B5D]">vueltas</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => adjustGaugeRows(1)}
                    className="w-10 h-10 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center font-bold text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </div>

            {/* SELECTION SENSITIVE SECRET OF TENSION */}
            <div className="pt-2 border-t border-[#F2ECE4]">
              <button
                type="button"
                onClick={() => { setShowTensionSecret(!showTensionSecret); playClickSound(); }}
                className="w-full p-3 rounded-xl bg-[#FAF6F0] hover:bg-[#F2EAE0] border border-[#BDAE9C] flex items-center justify-between text-left transition-all duration-300 relative overflow-hidden group select-none cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2 select-none">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#A67C52] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#A67C52]"></span>
                  </span>
                  <span className="text-xs font-bold text-[#4A443F] uppercase tracking-wider">
                    💡 Secreto de tensión (¡Muy importante!)
                  </span>
                </div>
                <span className="text-[#A67C52] font-semibold text-xs transition-colors group-hover:text-[#8D653E]">
                  {showTensionSecret ? 'Ocultar ▲' : 'Ver secreto ▼'}
                </span>
              </button>

              <AnimatePresence>
                {showTensionSecret && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 p-3.5 rounded-xl bg-white border border-[#EAE0D5] text-xs text-[#7D6B5D] leading-relaxed font-semibold">
                      ¡No te preocupes si al iniciar notas diferencias! Es sumamente común que al montar los puntos y tejer las primeras 3 o 4 hileras el ancho se sienta comprimido (ej. 12 cm), pero al tejer más vueltas, el tejido se relaje y mida más (ej. 14 cm).
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* SECTION 2: ¿Qué vas a tejer? */}
          <div className="bg-white p-4 md:p-6 rounded-[24px] shadow-[0_10px_30px_rgba(166,124,82,0.03)] border border-[#EAE0D5] space-y-4">
            <div>
              <div className="mb-1.5">
                <span className="inline-block px-2.5 py-0.5 bg-[#EAE0D5] rounded-full text-[10px] font-bold text-[#7D6B5D]">
                  Paso 2: proyecto y medidas
                </span>
              </div>
              <h3 className="font-serif font-bold text-xl md:text-2xl text-[#4A443F] mb-1">
                ¿Qué vas a tejer y qué medida tendrá?
              </h3>
              <p className="text-xs md:text-sm text-[#7D6B5D] leading-relaxed">
                Ponle un <strong>nombre opcional</strong> a tu labor para guardarla y selecciona el <strong>tipo de prenda</strong> que deseas confeccionar.
              </p>
            </div>

            {/* Name input directly connected here under Progressive Disclosure */}
            <div className="pt-0.5 font-sans">
              <button
                type="button"
                onClick={() => { setShowNameInput(!showNameInput); playClickSound(); }}
                className="text-[11px] font-bold text-[#A67C52] hover:text-[#8D653E] cursor-pointer inline-flex items-center gap-1 transition-colors"
              >
                <span>{showNameInput ? '✏️ Ocultar nombre del proyecto ▲' : '✏️ Personalizar nombre del proyecto (opcional) ▼'}</span>
              </button>
              {showNameInput && (
                <div className="mt-2 bg-[#FDFBF7] p-3 rounded-xl border border-[#D5C7B8] space-y-1 animate-fadeIn">
                  <label htmlFor="input-project-name" className="block text-xs font-bold text-[#7D6B5D]">
                    Nombre de tu tejido (ej. Bufanda de Daniel, Saco verde...)
                  </label>
                  <input
                    id="input-project-name"
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="Mi tejido soñado..."
                    className="w-full text-sm font-semibold p-2.5 rounded-lg bg-white border border-[#D5C7B8] focus:border-[#A67C52] focus:outline-hidden text-[#4A443F]"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7D6B5D] mb-1.5 font-sans">
                <strong>Selecciona la prenda</strong> que vas a confeccionar:
              </label>
              {/* Preset Selector Grid - more compact labels and custom size */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-2.5 rounded-xl border transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer select-none ${
                      selectedPreset === preset.id
                        ? 'bg-[#F7F1E9] border-[#A67C52] ring-2 ring-[#A67C52]/20 scale-102 font-bold'
                        : 'bg-white border-[#EAE0D5] hover:bg-[#F7F1E9]'
                    }`}
                  >
                    <span className="text-2.5xl">{preset.icon}</span>
                    <span className="text-xs text-[#4A443F] block font-sans font-bold leading-none">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Width & Height Dimensions Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-[#EAE0D5]">
              
              {/* Desired Width (Ancho) */}
              <div className="bg-[#FDFBF7] p-3 rounded-xl border border-[#EAE0D5] space-y-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[#4A443F]">
                    <strong>Ancho deseado</strong> del tejido
                  </span>
                  <span className="text-[10px] font-bold text-[#A67C52] bg-[#F7F1E9] px-2 py-0.5 rounded-md border border-[#EAE0D5] font-sans">Ancho</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustWidth(-2)}
                    className="w-10 h-10 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center font-bold text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
                  >
                    <Minus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
                  </button>
                  
                  <div className="flex-1 relative">
                    <input
                      type="number"
                      value={targetWidth}
                      onChange={(e) => setTargetWidth(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full h-10 text-center text-sm font-bold rounded-lg bg-white border border-[#D5C7B8] text-[#4A443F] focus:outline-hidden focus:border-[#A67C52]"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#7D6B5D] font-mono">cm</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => adjustWidth(2)}
                    className="w-10 h-10 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center font-bold text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* Desired Height/Length (Alto/Largo) */}
              <div className="bg-[#FDFBF7] p-3 rounded-xl border border-[#EAE0D5] space-y-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[#4A443F]">
                    <strong>Alto / Largo deseado</strong> del tejido
                  </span>
                  <span className="text-[10px] font-bold text-[#A67C52] bg-[#F7F1E9] px-2 py-0.5 rounded-md border border-[#EAE0D5] font-sans">Alto</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustHeight(-5)}
                    className="w-10 h-10 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center font-bold text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
                  >
                    <Minus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
                  </button>
                  
                  <div className="flex-1 relative">
                    <input
                      type="number"
                      value={targetHeight}
                      onChange={(e) => setTargetHeight(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full h-10 text-center text-sm font-bold rounded-lg bg-white border border-[#D5C7B8] text-[#4A443F] focus:outline-hidden focus:border-[#A67C52]"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#7D6B5D] font-mono">cm</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => adjustHeight(5)}
                    className="w-10 h-10 rounded-lg bg-[#F7F1E9] hover:bg-[#EAE0D5] border border-[#D5C7B8] flex items-center justify-center font-bold text-[#4A443F] active:scale-95 transition-all select-none cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#7D6B5D]" strokeWidth={2.5} />
                  </button>
                </div>
              </div>

            </div>

            {/* Action button directly saves and counter configures */}
            <div className="pt-4 border-t border-[#EAE0D5] space-y-1.5 font-sans">
              <button
                id="btn-send-to-counter"
                type="button"
                onClick={handleSend}
                className="w-full py-3.5 rounded-xl bg-[#A67C52] hover:bg-[#8D653E] text-white font-bold text-sm flex justify-center items-center gap-1.5 transition-all shadow-xs tracking-wide btn-tap-effect cursor-pointer"
              >
                <span>📐 Ver cálculo</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <p className="text-[10px] text-[#7D6B5D] text-center italic leading-tight">
                Proceder al panel para ver el plano de diseño y guías interactivas para tu "{projectTitle || 'Tejido del Alma'}".
              </p>
            </div>

          </div>
        </div>

      </div>
  );
}
