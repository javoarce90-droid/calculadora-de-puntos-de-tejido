import React, { useState, useEffect } from 'react';
import { Project, Gauge } from '../types';
import { Plus, Minus, RotateCcw, Save, Trash2, CheckCircle2, ChevronRight, PenTool, Sparkles, BookOpen, Ruler } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playClickSound, playSuccessChime } from './AudioFeedback';
import InteractiveYarnBlueprint from './InteractiveYarnBlueprint';

// @ts-ignore
import castOnImage from '../assets/images/cast_on_guide_1781096249444.png';
// @ts-ignore
import rowsImage from '../assets/images/rows_guide_1781096261672.png';

interface RowCounterProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onUpdateProject: (project: Project) => void;
  onCreateProject: (name: string, targetRows: number, targetStitches: number, gauge?: Gauge) => void;
  onDeleteProject: (id: string) => void;
  onSwitchTab?: (tab: 'calculator' | 'counter' | 'disminuciones') => void;
  isComingFromCalculator?: boolean;
  setIsComingFromCalculator?: (val: boolean) => void;
}

export default function RowCounter({
  projects,
  activeProjectId,
  onSelectProject,
  onUpdateProject,
  onCreateProject,
  onDeleteProject,
  onSwitchTab,
  isComingFromCalculator = false,
  setIsComingFromCalculator,
}: RowCounterProps) {
  const [newProjName, setNewProjName] = useState('');
  const [newProjGoal, setNewProjGoal] = useState(50);
  const [newProjStitches, setNewProjStitches] = useState(40);
  const [isCreating, setIsCreating] = useState(false);
  const [creationMethod, setCreationMethod] = useState<'choose' | 'manual'>('choose');
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notesTemp, setNotesTemp] = useState('');

  // Sane state-driven safe deletion confirms
  const [showDeleteDraftConfirm, setShowDeleteDraftConfirm] = useState(false);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);
  
  // Find current active project
  const activeProject = projects.find(p => p.id === activeProjectId) || null;

  useEffect(() => {
    if (activeProject) {
      setNotesTemp(activeProject.notes || '');
    }
  }, [activeProjectId, activeProject?.id]);

  const incrementRows = () => {
    if (!activeProject) return;
    playClickSound();
    
    const updatedCount = activeProject.currentRows + 1;
    const isGoalReached = updatedCount === activeProject.targetRows;
    
    if (isGoalReached) {
      playSuccessChime();
    }
    
    onUpdateProject({
      ...activeProject,
      currentRows: updatedCount,
    });
  };

  const decrementRows = () => {
    if (!activeProject || activeProject.currentRows <= 0) return;
    playClickSound();
    onUpdateProject({
      ...activeProject,
      currentRows: activeProject.currentRows - 1,
    });
  };

  const resetRows = () => {
    if (!activeProject) return;
    if (window.confirm('¿Quieres volver el contador a 0 para este proyecto?')) {
      playClickSound();
      onUpdateProject({
        ...activeProject,
        currentRows: 0,
      });
    }
  };

  const saveNotes = () => {
    if (!activeProject) return;
    onUpdateProject({
      ...activeProject,
      notes: notesTemp,
    });
    setIsEditingNotes(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    onCreateProject(newProjName.trim(), newProjGoal, newProjStitches);
    setNewProjName('');
    setIsCreating(false);
  };

  const getPercentage = () => {
    if (!activeProject || activeProject.targetRows <= 0) return 0;
    return Math.min(100, Math.round((activeProject.currentRows / activeProject.targetRows) * 100));
  };

  const hasReachedGoal = activeProject && activeProject.currentRows >= activeProject.targetRows && activeProject.targetRows > 0;

  const isConfirmed = !!(activeProject && (activeProject.isConfirmed || activeProject.currentRows > 0));

  // PROGRESSIVE DISCLOSURE: Stop / show only cast-on steps & tutorials when not confirmed AND coming from calculator!
  if (activeProject && !isConfirmed && isComingFromCalculator) {
    return (
      <div className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-3xl shadow-[0_15px_40px_rgba(166,124,82,0.06)] border-2 border-[#EAE0D5] space-y-6">
        
        {/* Header with name and Back button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b-2 border-[#F7F1E9] pb-4">
          <div>
            <span className="text-[10px] font-bold text-[#A67C52] bg-[#F7F1E9] px-2.5 py-1 rounded-full uppercase tracking-wider">
              Borrador Inicial del Tejido 🧶
            </span>
            <h2 className="text-xl md:text-2xl font-serif font-bold text-[#4A443F] mt-1.5 leading-tight">
              {activeProject.name}
            </h2>
          </div>
          <div className="flex gap-2 items-center">
            {onSwitchTab && (
              <button
                onClick={() => { playClickSound(); onSwitchTab('calculator'); }}
                className="px-3.5 py-1.5 text-xs border border-[#EAE0D5] hover:border-[#A67C52] hover:bg-[#F7F1E9] text-[#7D6B5D] hover:text-[#A67C52] rounded-full transition-all cursor-pointer font-bold flex items-center gap-1 shrink-0"
              >
                <span>📐 Volver a calibrar</span>
              </button>
            )}

            {showDeleteDraftConfirm ? (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-full px-3 py-1 animate-fadeIn">
                <span className="text-[10px] font-bold text-red-600">¿Borrar?</span>
                <button
                  onClick={() => {
                    playClickSound();
                    onDeleteProject(activeProject.id);
                    setShowDeleteDraftConfirm(false);
                  }}
                  className="text-[10px] font-bold text-white bg-red-500 hover:bg-red-600 px-2 py-0.5 rounded-full cursor-pointer"
                >
                  Sí
                </button>
                <button
                  onClick={() => {
                    playClickSound();
                    setShowDeleteDraftConfirm(false);
                  }}
                  className="text-[10px] font-semibold text-gray-500 hover:text-gray-700 px-1 py-0.5"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  playClickSound();
                  setShowDeleteDraftConfirm(true);
                }}
                className="px-3 py-1.5 border border-red-100 hover:bg-red-50 text-red-500 rounded-full transition-all cursor-pointer text-xs flex items-center gap-1 font-bold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>
            )}
          </div>
        </div>

        {/* Central Instruction banner */}
        <div className="bg-[#FAF6F0] p-5 md:p-6 rounded-2xl border-2 border-[#EADFCB] space-y-2 text-center relative overflow-hidden select-none">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-linear-to-r from-[#BDAE9C] via-[#A67C52] to-[#BDAE9C]" />
          <span className="text-3xl block filter drop-shadow-xs">🧶🪡</span>
          <h3 className="font-serif font-bold text-lg md:text-xl text-[#4A443F] leading-tight">
            Estos son tus cálculos
          </h3>
          <p className="text-sm md:text-base text-[#4A443F] max-w-xl mx-auto leading-relaxed">
            Para iniciar tu tejido de <span className="font-bold underline text-[#4A443F]">{activeProject.name}</span> tienes que tejer <span className="font-bold text-lg text-[#A67C52] bg-white border border-[#EAE0D5] px-2.5 py-0.5 rounded-lg shadow-2xs font-mono">{activeProject.targetStitches}</span> puntos y <span className="font-bold text-lg text-[#7D6B5D] bg-white border border-[#EAE0D5] px-2.5 py-0.5 rounded-lg shadow-2xs font-mono">{activeProject.targetRows}</span> vueltas.
          </p>
        </div>

        {/* The Stitches & Rows Counter Tutorial + Blueprint (Primary Focus) */}
        <div className="space-y-6">
          {activeProject.presetId && activeProject.targetWidth && activeProject.targetHeight && activeProject.gauge && (
            <div className="bg-[#FAF9F5] p-5 rounded-2xl border border-[#EAE0D5] space-y-2 text-left">
              <div className="flex items-center gap-2 border-b border-[#EAE0D5] pb-2">
                <Ruler className="w-4 h-4 text-[#A67C52]" />
                <h4 className="font-serif font-bold text-[#4A443F] text-xs uppercase tracking-wide">Plano de confección interactivo</h4>
              </div>
              <p className="text-xs text-[#7D6B5D] leading-relaxed">
                Consúltalo para comparar el ancho y alto del tejido físico con el plano de tu diseño de {activeProject.name}:
              </p>
              <InteractiveYarnBlueprint
                presetId={activeProject.presetId}
                targetWidth={activeProject.targetWidth}
                targetHeight={activeProject.targetHeight}
                calculatedStitches={activeProject.targetStitches}
                calculatedRows={activeProject.targetRows}
                gaugeRows={activeProject.gauge.rows}
              />
            </div>
          )}
        </div>

        {/* Large confirmation button */}
        <div className="pt-4 border-t-2 border-[#F7F1E9]">
          <button
            onClick={() => {
              playSuccessChime();
              onUpdateProject({
                ...activeProject,
                isConfirmed: true,
              });
              if (setIsComingFromCalculator) {
                setIsComingFromCalculator(false);
              }
            }}
            className="w-full py-4 rounded-2xl bg-[#A67C52] hover:bg-[#8D653E] text-white hover:text-white font-bold text-sm md:text-base flex items-center justify-center gap-2.5 transition-all shadow-md hover:shadow-lg active:scale-98 select-none btn-tap-effect cursor-pointer"
          >
            <span>🧶 Empezar a tejer y contar vueltas</span>
            <ChevronRight className="w-5 h-5 shrink-0 text-white/80" />
          </button>
          <p className="text-[10px] md:text-xs text-[#7D6B5D] text-center italic mt-2.5 leading-tight select-none">
            Al clickear, se habilitará el contador táctil gigante de vueltas para registrar tu avance fila por fila.
          </p>
        </div>

      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* LEFT COLUMN: Project Selector & Management */}
      <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-xs border border-[#EAE0D5]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-serif font-bold text-[#4A443F] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#A67C52]" />
            Tus tejidos
          </h3>
          <button
            id="btn-new-project"
            onClick={() => {
              setCreationMethod('choose');
              setIsCreating(!isCreating);
            }}
            className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#A67C52] hover:bg-[#8D653E] text-white flex items-center gap-1 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuevo
          </button>
        </div>

        {/* Create Project Modal / Inline form */}
        <AnimatePresence>
          {isCreating && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-4 bg-[#F7F1E9] rounded-xl border border-[#D5C7B8] overflow-hidden"
            >
              {creationMethod === 'choose' ? (
                <div className="space-y-3.5">
                  <div className="text-xs font-bold text-[#4A443F] text-center">
                    ¿Cómo quieres crear tu tejido?
                  </div>
                  <p className="text-xs text-[#7D6B5D] text-center leading-relaxed font-medium">
                    Dado que tu lana, agujas o medidas cambian con cada labor, te sugerimos calcular los puntos exactos primero.
                  </p>
                  
                  <div className="flex flex-col gap-2 pt-1 font-sans">
                    <button
                      type="button"
                      onClick={() => {
                        if (onSwitchTab) {
                          onSwitchTab('calculator');
                          setIsCreating(false);
                        }
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#A67C52] text-white hover:bg-[#8D653E] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                    >
                      <span>📐 Calcular puntos y filas (recomendado)</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setCreationMethod('manual')}
                      className="w-full py-2 px-3 rounded-xl bg-white text-[#4A443F] hover:bg-gray-50 font-bold text-xs border border-[#D5C7B8] flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>🖋️ Crear de forma manual</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="w-full py-1 text-center text-[11px] text-[#7D6B5D] font-medium hover:underline cursor-pointer mt-1"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreate} className="space-y-3">
                  <div>
                    <label id="lbl-project-name" className="block text-xs font-semibold text-[#7D6B5D] mb-1">Nombre del tejido (ej. Bufanda azul)</label>
                    <input
                      type="text"
                      value={newProjName}
                      onChange={(e) => setNewProjName(e.target.value)}
                      placeholder="Mi hermoso saco..."
                      className="w-full text-sm p-2 rounded-lg bg-white border border-[#D5C7B8] focus:outline-hidden focus:border-[#A67C52] px-3 py-2 text-[#4A443F]"
                      required
                    />
                  </div>
                          <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#7D6B5D] mb-1">Vueltas meta</label>
                      <input
                        type="number"
                        value={newProjGoal}
                        onChange={(e) => setNewProjGoal(Math.max(1, parseInt(e.target.value) || 0))}
                        className="w-full text-sm p-2 rounded-lg bg-white border border-[#D5C7B8] focus:outline-hidden text-[#4A443F]"
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#7D6B5D] mb-1">Puntos estimados</label>
                      <input
                        type="number"
                        value={newProjStitches}
                        onChange={(e) => setNewProjStitches(Math.max(1, parseInt(e.target.value) || 0))}
                        className="w-full text-sm p-2 rounded-lg bg-white border border-[#D5C7B8] focus:outline-hidden text-[#4A443F]"
                        min="1"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={() => setCreationMethod('choose')}
                      className="text-xs font-bold text-[#A67C52] hover:underline cursor-pointer"
                    >
                      ← Volver
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCreating(false)}
                        className="text-xs font-semibold px-2 py-1 rounded-lg border border-[#D5C7B8] text-[#7D6B5D] cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="text-xs font-semibold px-2 py-1 rounded-lg bg-[#A67C52] text-white hover:bg-[#8D653E] cursor-pointer"
                      >
                        Crear
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Project List */}
        <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          {projects.length === 0 ? (
            <div className="text-center py-8 text-[#7D6B5D] text-xs font-semibold">
              <span className="text-2xl block mb-2">🧶</span>
              Aún no tienes tejidos guardados. ¡Crea uno nuevo arriba o usa la calculadora para enviarlo aquí!
            </div>
          ) : (
            projects.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectProject(p.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                  p.id === activeProjectId
                    ? 'bg-[#F7F1E9] border-[#A67C52] shadow-xs'
                    : 'bg-white border-[#EAE0D5] hover:bg-[#F7F1E9]'
                }`}
              >
                <div className="flex-1 min-w-0 pr-2">
                  <div className="font-semibold text-sm text-[#4A443F] truncate flex items-center gap-1.5">
                    {p.name}
                    {p.currentRows >= p.targetRows && p.targetRows > 0 && (
                      <span className="text-xs text-[#81B29A]" title="Tejido terminado">✓</span>
                    )}
                  </div>
                  <div className="text-xs text-[#7D6B5D] flex justify-between mt-1">
                    <span>Progreso: {p.currentRows} de {p.targetRows} vtas</span>
                    <span className="font-semibold">{Math.min(100, Math.round((p.currentRows / p.targetRows) * 100))}%</span>
                  </div>
                </div>
                
                {deletingProjectId === p.id ? (
                  <div 
                    className="flex items-center gap-1.5 bg-red-50 border border-red-100 px-2 py-1 rounded-lg text-[10px] font-bold text-red-600 shrink-0 select-none animate-fadeIn" 
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>¿Borrar?</span>
                    <button
                      onClick={() => {
                        playClickSound();
                        onDeleteProject(p.id);
                        setDeletingProjectId(null);
                      }}
                      className="bg-red-500 hover:bg-red-600 text-white px-2 py-0.5 rounded-md cursor-pointer font-bold"
                    >
                      Sí
                    </button>
                    <button
                      onClick={() => {
                        playClickSound();
                        setDeletingProjectId(null);
                      }}
                      className="text-gray-400 hover:text-gray-600 px-1 py-0.5 cursor-pointer font-bold"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      playClickSound();
                      setDeletingProjectId(p.id);
                    }}
                    className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer shrink-0"
                    title="Eliminar tejido"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive Large Tactile Counter */}
      <div className="lg:col-span-8 bg-white p-8 rounded-3xl shadow-[0_10px_30px_rgba(166,124,82,0.05)] border border-[#EAE0D5] flex flex-col justify-between min-h-[460px]">
        {activeProject ? (
          <div className="space-y-6 flex-1 flex flex-col justify-between">
            
            {/* Top header state info */}
            <div className="flex justify-between items-start border-b border-[#EAE0D5] pb-4">
              <div>
                <span className="text-xs font-bold text-[#A67C52] bg-[#F7F1E9] px-2.5 py-1 rounded-full">
                  Tejiendo ahora
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#4A443F] mt-2 leading-tight">
                  {activeProject.name}
                </h2>
                {activeProject.targetStitches > 0 && (
                  <p className="text-xs text-[#7D6B5D] mt-1 font-medium font-serif">
                    Ancho: {activeProject.targetStitches} puntos montados en la aguja.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {onSwitchTab && (
                  <button
                    onClick={() => onSwitchTab('calculator')}
                    className="px-2.5 py-1 text-xs border border-[#EAE0D5] hover:border-[#A67C52] hover:bg-[#F7F1E9] text-[#7D6B5D] hover:text-[#A67C52] rounded-full transition-all cursor-pointer font-bold flex items-center gap-1 shrink-0"
                    title="Ajustar o recalcular los puntos con otra lana/técnica"
                  >
                    <span>📐 Recalcular</span>
                  </button>
                )}
                <button
                  onClick={resetRows}
                  className="p-1.5 border border-[#EAE0D5] hover:border-red-200 hover:bg-red-50 text-[#7D6B5D] hover:text-red-600 rounded-full transition-all cursor-pointer"
                  title="Reiniciar a 0 este contador"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Giant Numbers & Big Click Button */}
            <div className="flex flex-col items-center justify-center my-6 py-2 relative">
              
              {/* Confetti-like effect on Goal Reached */}
              {hasReachedGoal && (
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="text-center"
                  >
                    <Sparkles className="w-20 h-20 text-[#81B29A] opacity-25 mx-auto" />
                    <span className="absolute text-5xl rotate-[12deg] left-8 top-0">🎉</span>
                    <span className="absolute text-5xl rotate-[-12deg] right-8 bottom-0">🧶</span>
                  </motion.div>
                </div>
              )}

              {/* Number display styled like physical tally counter */}
              <div className="relative z-10 text-center select-none">
                <p className="text-sm font-semibold tracking-widest text-[#7D6B5D] mb-1">
                  Vueltas alcanzadas
                </p>
                <div className="flex items-baseline justify-center gap-2">
                  <motion.span
                    key={activeProject.currentRows}
                    initial={{ y: -30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-8xl md:text-9xl font-bold text-[#4A443F] font-mono tracking-tighter"
                  >
                    {activeProject.currentRows}
                  </motion.span>
                  
                  {activeProject.targetRows > 0 && (
                    <span className="text-3xl text-[#D5C7B8] font-mono">
                      / {activeProject.targetRows}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex items-center justify-center gap-1">
                  {hasReachedGoal ? (
                    <span className="flex items-center gap-1 text-sm font-semibold text-[#81B29A] bg-[#EFF7F2] px-3 py-1 rounded-full border border-[#D5EADF]">
                      <CheckCircle2 className="w-4 h-4" />
                      ¡Felicitaciones! Llegaste a tu meta.
                    </span>
                  ) : activeProject.targetRows > 0 ? (
                    <span className="text-sm font-semibold text-[#7D6B5D]">
                      Faltan {activeProject.targetRows - activeProject.currentRows} vueltas para terminar
                    </span>
                  ) : (
                    <span className="text-xs text-[#7D6B5D]">Sin meta definida</span>
                  )}
                </div>
              </div>

              {/* Giant Click Area */}
              <div className="mt-8 grid grid-cols-12 gap-4 w-full max-w-md">
                
                {/* Decrement Button */}
                <button
                  onClick={decrementRows}
                  className="col-span-3 aspect-square rounded-2xl border-2 border-[#EAE0D5] hover:bg-[#F7F1E9] flex flex-col justify-center items-center text-[#7D6B5D] active:scale-90 transition-all btn-tap-effect cursor-pointer"
                  title="Restar vuelta"
                >
                  <Minus className="w-8 h-8" strokeWidth={3} />
                  <span className="text-[10px] font-bold mt-1">Restar</span>
                </button>

                {/* Primary Giant Increment Button (Extremely tactile) */}
                <button
                  onClick={incrementRows}
                  className="col-span-9 aspect-auto h-20 md:h-24 rounded-3xl bg-[#A67C52] hover:bg-[#8D653E] active:scale-95 text-white flex justify-center items-center gap-3 px-6 shadow-sm hover:shadow-xs transition-all btn-tap-effect select-none cursor-pointer"
                >
                  <Plus className="w-8 h-8" strokeWidth={3} />
                  <span className="text-xl font-bold tracking-wide">Sumar vuelta</span>
                </button>

              </div>
            </div>

            {/* Yarn Progress Pathway */}
            {activeProject.targetRows > 0 && (
              <div className="py-4 border-t border-[#EAE0D5]">
                <div className="flex justify-between items-center text-xs text-[#7D6B5D] mb-2 font-bold">
                  <span>Hilera {activeProject.currentRows}</span>
                  <span className="flex items-center gap-1 font-serif">
                    🧶 {getPercentage()}% del proyecto completado
                  </span>
                  <span>Meta {activeProject.targetRows}</span>
                </div>
                
                {/* Visual wool trail progress bar */}
                <div className="relative h-4 bg-[#F2ECE4] rounded-full overflow-hidden border border-[#D5C7B8]">
                  {/* Styled like knitting thread */}
                  <motion.div
                    className="absolute top-0 left-0 bottom-0 bg-linear-to-r from-[#D5C7B8] to-[#A67C52] rounded-full"
                    style={{ width: `${getPercentage()}%` }}
                    layout
                    transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                  >
                    {/* Stripes mimicking yarn spiral texture */}
                    <div 
                      className="w-full h-full opacity-15"
                      style={{
                        backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, #fff 10px, #fff 20px)`,
                      }}
                    ></div>
                    
                    {/* The actual ball of wool at the end of the progress bar */}
                    {getPercentage() > 1 && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#A67C52] shadow-xs flex items-center justify-center animated-pulse border-2 border-white translate-x-2">
                        <span className="text-[10px]">🧶</span>
                      </div>
                    )}
                  </motion.div>
                </div>
              </div>
            )}

            {/* Interactive Confection Blueprint Card */}
            {activeProject.presetId && activeProject.targetWidth && activeProject.targetHeight && activeProject.gauge && (
              <div className="space-y-4 mt-6">
                
                {/* Plan container */}
                <div className="bg-[#FAF9F5] p-4 md:p-5 rounded-2xl border border-[#EAE0D5] space-y-2.5 text-left">
                  <div className="flex items-center gap-2 border-b border-[#EAE0D5] pb-2">
                    <Ruler className="w-4 h-4 text-[#A67C52]" />
                    <h4 className="font-serif font-bold text-[#4A443F] text-[13px] uppercase tracking-wide">Plano de confección interactivo</h4>
                  </div>
                  <p className="text-[11px] text-[#7D6B5D] leading-relaxed">
                    Consúltalo mientras avanzas en tu tejido. Compara las dimensiones reales con este esquema interactivo:
                  </p>
                  <InteractiveYarnBlueprint
                    presetId={activeProject.presetId}
                    targetWidth={activeProject.targetWidth}
                    targetHeight={activeProject.targetHeight}
                    calculatedStitches={activeProject.targetStitches}
                    calculatedRows={activeProject.targetRows}
                    gaugeRows={activeProject.gauge.rows}
                  />
                </div>

              </div>
            )}

            {/* Extra notes space */}
            <div className="pt-4 border-t border-[#EAE0D5] bg-[#F7F1E9] p-4 rounded-2xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-[#7D6B5D] flex items-center gap-1">
                  <PenTool className="w-3.5 h-3.5 text-[#A67C52]" />
                  Instrucciones o notas del tejido
                </span>
                
                {!isEditingNotes ? (
                  <button
                    onClick={() => setIsEditingNotes(true)}
                    className="text-xs font-bold text-[#A67C52] hover:underline cursor-pointer"
                  >
                    Editar notas
                  </button>
                ) : (
                  <button
                    onClick={saveNotes}
                    className="text-xs font-bold text-[#81B29A] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3 h-3" />
                    Guardar
                  </button>
                )}
              </div>
              
              {!isEditingNotes ? (
                <div className="text-sm text-[#4A443F] italic leading-relaxed min-h-[40px] whitespace-pre-wrap font-medium">
                  {activeProject.notes ? (
                    activeProject.notes
                  ) : (
                    <span className="text-[#7D6B5D]/60 font-normal">Puedes escribir recordatorios aquí. Ejemplo: "Aumentar 1 punto en cada extremo cada 10 vueltas para formar las mangas" o escribir el número de aguja que usas.</span>
                  )}
                </div>
              ) : (
                <textarea
                  id="textarea-notes"
                  value={notesTemp}
                  onChange={(e) => setNotesTemp(e.target.value)}
                  placeholder="Recordatorios del patrón, agujas usadas, colores..."
                  className="w-full text-sm p-3 rounded-xl bg-white border border-[#D5C7B8] focus:ring-1 focus:ring-[#A67C52] focus:outline-hidden text-[#4A443F] min-h-[85px] resize-y"
                />
              )}
            </div>

          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-8 border-2 border-dashed border-[#BDAE9C] rounded-2xl">
            <span className="text-6xl mb-4">🧶</span>
            <h3 className="text-xl font-serif font-bold text-[#4A443F] mb-1">
              ¿Listo para empezar a contar?
            </h3>
            <p className="text-sm text-[#7D6B5D] max-w-sm mb-6 leading-relaxed">
              Crea un nuevo proyecto en el menú lateral de la izquierda, o ve a la pestaña "Calcular Puntos" para calcular una muestra y empezar con un solo clic.
            </p>
            <button
              onClick={() => setIsCreating(true)}
              className="px-5 py-3 rounded-xl bg-[#A67C52] text-white hover:bg-[#8D653E] font-bold text-sm flex items-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Crear mi primer proyecto de tejido
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
