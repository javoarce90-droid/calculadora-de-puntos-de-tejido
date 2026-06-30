import React, { useState, useEffect } from 'react';
import { Gauge, Project, Muestra } from '../types';
import InteractiveYarnBlueprint from './InteractiveYarnBlueprint';
import { Ruler, Plus, CheckCircle2, ChevronRight, Pencil, Layers, Trash2 } from 'lucide-react';
import { playSuccessChime, playClickSound } from './AudioFeedback';
import { motion, AnimatePresence } from 'motion/react';
import NumberField from './NumberField';
import MuestraForm, { MuestraFormData } from './MuestraForm';
import { muestraSummary } from '../utils/muestra';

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
  muestras: Muestra[];
  activeMuestraId: string | null;
  onSelectMuestra: (id: string) => void;
  onCreateMuestra: (data: Omit<Muestra, 'id' | 'createdAt'>) => Muestra;
  onUpdateMuestra: (muestra: Muestra) => void;
  onDeleteMuestra: (id: string) => void;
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

export default function StitchCalculator({
  onSendToCounter,
  muestras,
  activeMuestraId,
  onSelectMuestra,
  onCreateMuestra,
  onUpdateMuestra,
  onDeleteMuestra,
}: StitchCalculatorProps) {
  // Muestra activa: de ella salen los puntos/vueltas del cálculo.
  const activeMuestra = muestras.find(m => m.id === activeMuestraId) ?? null;
  const gaugeStitches = activeMuestra?.stitches ?? 20;
  const gaugeRows = activeMuestra?.rows ?? 28;

  // Estado del "hub" de muestra: formulario y panel de gestión.
  const [muestraForm, setMuestraForm] = useState<{ open: boolean; editing: Muestra | null }>({ open: false, editing: null });
  const [showMuestrasPanel, setShowMuestrasPanel] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNewMuestra = () => { setMuestraForm({ open: true, editing: null }); setShowMuestrasPanel(false); };
  const openEditMuestra = (m: Muestra) => { setMuestraForm({ open: true, editing: m }); };
  const closeMuestraForm = () => setMuestraForm({ open: false, editing: null });

  const handleSaveMuestra = (data: MuestraFormData) => {
    if (muestraForm.editing) {
      onUpdateMuestra({ ...muestraForm.editing, ...data });
    } else {
      onCreateMuestra(data);
    }
    closeMuestraForm();
  };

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
      // Si la IA propone una tensión, se guarda como muestra reutilizable y queda activa.
      if (data.gaugeStitches && data.gaugeRows) {
        onCreateMuestra({
          name: '',
          needle: data.recommendedNeedles || '',
          yarn: data.recommendedYarn || '',
          stitches: Number(data.gaugeStitches) || 20,
          rows: Number(data.gaugeRows) || 28,
        });
      }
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
          {/* SECTION 1: Tu muestra (hub reutilizable) */}
          <div className="bg-white p-4 md:p-6 rounded-[24px] shadow-[0_10px_30px_rgba(166,124,82,0.03)] border border-[#EAE0D5] space-y-4">

            <div>
              <div className="mb-1.5">
                <span className="inline-block px-2.5 py-0.5 bg-[#EAE0D5] rounded-full text-[11px] font-bold text-[#7D6B5D]">
                  Paso 1: tu muestra
                </span>
              </div>
              <h3 className="font-serif font-bold text-xl md:text-2xl text-[#4A443F]">
                Tu muestra de tensión
              </h3>
              <p className="text-sm text-[#6B5C4F] leading-relaxed">
                {muestras.length === 0
                  ? 'La muestra se calcula una sola vez por aguja y tipo de lana. Después la reutilizás en cada proyecto.'
                  : 'Elegí la muestra con la que vas a tejer. La guardás una vez y la reutilizás siempre.'}
              </p>
            </div>

            {muestraForm.open ? (
              /* Estado: formulario de crear/editar */
              <MuestraForm
                initial={muestraForm.editing}
                onSave={handleSaveMuestra}
                onCancel={closeMuestraForm}
                showCancel={muestras.length > 0}
              />
            ) : muestras.length === 0 ? (
              /* Estado: primera vez */
              <div className="rounded-2xl border-2 border-dashed border-[#D5C7B8] bg-[#FDFBF7] p-6 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F7F1E9] border border-[#EAE0D5] flex items-center justify-center">
                  <Ruler className="w-7 h-7 text-[#A67C52]" />
                </div>
                <div className="space-y-1">
                  <p className="font-serif font-bold text-lg text-[#4A443F]">Todavía no tenés ninguna muestra</p>
                  <p className="text-sm text-[#6B5C4F] leading-relaxed max-w-md mx-auto">
                    Creá tu primera muestra con tu aguja y tu lana. Es rápido y solo se hace una vez.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewMuestra}
                  className="inline-flex items-center gap-1.5 py-3 px-5 rounded-xl bg-[#A67C52] hover:bg-[#8D653E] text-white font-bold text-sm transition-all shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear mi muestra</span>
                </button>
              </div>
            ) : (
              /* Estado: 1 muestra (se usa sola) o varias (selector) */
              <div className="space-y-3">
                {muestras.length === 1 && activeMuestra ? (
                  <div className="rounded-2xl border border-[#A67C52] bg-[#F7F1E9] p-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#A67C52] shrink-0" />
                        <span className="font-serif font-bold text-base text-[#4A443F] truncate">{activeMuestra.name}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#6B5C4F] mt-0.5">{muestraSummary(activeMuestra)}</p>
                      {(activeMuestra.needle || activeMuestra.yarn) && (
                        <p className="text-xs text-[#7D6B5D] mt-0.5 truncate">
                          {[activeMuestra.needle && `Aguja ${activeMuestra.needle}`, activeMuestra.yarn].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditMuestra(activeMuestra)}
                      className="shrink-0 inline-flex items-center gap-1 py-2 px-3 rounded-lg bg-white border border-[#D5C7B8] text-[#A67C52] text-xs font-bold hover:bg-[#FAF6F0] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Editar
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {muestras.map((m) => {
                      const isActive = m.id === activeMuestraId;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectMuestra(m.id)}
                          className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#F7F1E9] border-[#A67C52] ring-2 ring-[#A67C52]/20'
                              : 'bg-white border-[#EAE0D5] hover:bg-[#FAF6F0]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif font-bold text-base text-[#4A443F] truncate">{m.name}</span>
                            {isActive ? (
                              <CheckCircle2 className="w-4 h-4 text-[#A67C52] shrink-0" />
                            ) : (
                              <span className="text-[11px] font-bold text-[#A67C52] shrink-0">Usar</span>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-[#6B5C4F] mt-0.5">{muestraSummary(m)}</p>
                          {(m.needle || m.yarn) && (
                            <p className="text-xs text-[#7D6B5D] mt-0.5 truncate">
                              {[m.needle && `Aguja ${m.needle}`, m.yarn].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Acciones del hub */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={openNewMuestra}
                    className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-lg bg-white border border-[#D5C7B8] text-[#A67C52] text-xs font-bold hover:bg-[#FAF6F0] cursor-pointer transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir otra muestra
                  </button>
                  {muestras.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setShowMuestrasPanel(!showMuestrasPanel)}
                      className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-lg bg-white border border-[#D5C7B8] text-[#7D6B5D] text-xs font-bold hover:bg-[#FAF6F0] cursor-pointer transition-all"
                    >
                      <Layers className="w-3.5 h-3.5" /> {showMuestrasPanel ? 'Ocultar mis muestras' : 'Mis muestras'}
                    </button>
                  )}
                </div>

                {/* Panel de gestión de todas las muestras */}
                <AnimatePresence>
                  {showMuestrasPanel && muestras.length > 1 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-2xl border border-[#EAE0D5] bg-[#FDFBF7] divide-y divide-[#EAE0D5]">
                        {muestras.map((m) => (
                          <div key={m.id} className="p-3 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-[#4A443F] truncate">{m.name}</p>
                              <p className="text-xs text-[#7D6B5D]">{muestraSummary(m)}</p>
                            </div>
                            {confirmDeleteId === m.id ? (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-xs font-semibold text-[#6B5C4F]">¿Borrar?</span>
                                <button
                                  type="button"
                                  onClick={() => { onDeleteMuestra(m.id); setConfirmDeleteId(null); }}
                                  className="py-1.5 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                                >
                                  Sí
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="py-1.5 px-2.5 rounded-lg bg-white border border-[#D5C7B8] text-[#7D6B5D] text-xs font-bold cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  aria-label={`Editar ${m.name}`}
                                  onClick={() => openEditMuestra(m)}
                                  className="p-2 rounded-lg bg-white border border-[#D5C7B8] text-[#A67C52] hover:bg-[#FAF6F0] cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Borrar ${m.name}`}
                                  onClick={() => setConfirmDeleteId(m.id)}
                                  className="p-2 rounded-lg bg-white border border-[#D5C7B8] text-red-500 hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Secreto de tensión (consejo general) */}
            {!muestraForm.open && muestras.length > 0 && (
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
                      <div className="mt-2 p-3.5 rounded-xl bg-white border border-[#EAE0D5] text-xs text-[#6B5C4F] leading-relaxed font-semibold">
                        ¡No te preocupes si al iniciar notas diferencias! Es sumamente común que al montar los puntos y tejer las primeras 3 o 4 hileras el ancho se sienta comprimido (ej. 12 cm), pero al tejer más vueltas, el tejido se relaje y mida más (ej. 14 cm).
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

          </div>

          {activeMuestra && (
          <div className="bg-white p-4 md:p-6 rounded-[24px] shadow-[0_10px_30px_rgba(166,124,82,0.03)] border border-[#EAE0D5] space-y-4">
            {/* SECTION 2: ¿Qué vas a tejer? */}
            <div>
              <div className="mb-1.5">
                <span className="inline-block px-2.5 py-0.5 bg-[#EAE0D5] rounded-full text-[11px] font-bold text-[#7D6B5D]">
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
                
                <NumberField
                  value={targetWidth}
                  onChange={setTargetWidth}
                  min={1}
                  max={400}
                  step={2}
                  suffix="cm"
                  ariaLabel="ancho deseado en centímetros"
                  onStep={playClickSound}
                />
              </div>

              {/* Desired Height/Length (Alto/Largo) */}
              <div className="bg-[#FDFBF7] p-3 rounded-xl border border-[#EAE0D5] space-y-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[#4A443F]">
                    <strong>Alto / Largo deseado</strong> del tejido
                  </span>
                  <span className="text-[10px] font-bold text-[#A67C52] bg-[#F7F1E9] px-2 py-0.5 rounded-md border border-[#EAE0D5] font-sans">Alto</span>
                </div>
                
                <NumberField
                  value={targetHeight}
                  onChange={setTargetHeight}
                  min={1}
                  max={1000}
                  step={5}
                  suffix="cm"
                  ariaLabel="alto deseado en centímetros"
                  onStep={playClickSound}
                />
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
              <p className="text-xs text-[#7D6B5D] text-center italic leading-tight">
                Proceder al panel para ver el plano de diseño y guías interactivas para tu "{projectTitle || 'Tejido del Alma'}".
              </p>
            </div>

          </div>
          )}
        </div>

      </div>
  );
}
