/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Project, TabType, Gauge, Muestra } from './types';
import StitchCalculator from './components/StitchCalculator';
import RowCounter from './components/RowCounter';
import KnitTutorial from './components/KnitTutorial';
import { Ruler, Sparkles, Volume2, VolumeX, Heart, BookOpen, Compass, RotateCcw, BarChart3, Settings, ShieldCheck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playClickSound, playSuccessChime } from './components/AudioFeedback';
import { initGoogleAnalytics, logNewVisit, trackEvent, getLocalTelemetry } from './utils/analytics';
import { newMuestraId, defaultMuestraName } from './utils/muestra';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [muestras, setMuestras] = useState<Muestra[]>([]);
  const [activeMuestraId, setActiveMuestraId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('calculator');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isComingFromCalculator, setIsComingFromCalculator] = useState(false);

  // Easter egg states to unlock the local analytics and live trace debugging board
  const [devClicks, setDevClicks] = useState(0);
  const [showDevModal, setShowDevModal] = useState(false);

  // Load from localStorage on build/mount
  useEffect(() => {
    try {
      const savedProjs = localStorage.getItem('teje_projects');
      const savedActive = localStorage.getItem('teje_active_project_id');
      const savedSound = localStorage.getItem('teje_sound_enabled');

      if (savedProjs) {
        setProjects(JSON.parse(savedProjs));
      } else {
        // Build initial sample projects so they have mock visual on startup if they don't have projects!
        const initialSamples: Project[] = [
          {
            id: 'sample-1',
            name: 'Manta suave para invierno',
            currentRows: 12,
            targetRows: 180,
            targetStitches: 140,
            notes: 'Muestra tejida con aguja N° 6 de madera. Lana boucle color mostaza.',
            createdAt: Date.now() - 100000000,
          },
          {
            id: 'sample-2',
            name: 'Gorro trenzado de Benja',
            currentRows: 22,
            targetRows: 22,
            targetStitches: 52,
            notes: '¡Meta cumplida! Doblar el elástico 4 cm antes de coser la borla roja superior.',
            createdAt: Date.now() - 50000000,
          }
        ];
        setProjects(initialSamples);
        localStorage.setItem('teje_projects', JSON.stringify(initialSamples));
      }

      if (savedActive) {
        setActiveProjectId(savedActive);
      } else {
        setActiveProjectId('sample-1');
      }

      if (savedSound !== null) {
        setSoundEnabled(savedSound === 'true');
      }

      // Muestras de tensión reutilizables (independientes de los proyectos)
      const savedMuestras = localStorage.getItem('teje_muestras');
      const savedActiveMuestra = localStorage.getItem('teje_active_muestra_id');
      if (savedMuestras) {
        const parsed: Muestra[] = JSON.parse(savedMuestras);
        setMuestras(parsed);
        // Asegurar que la muestra activa exista; si no, usar la primera.
        if (savedActiveMuestra && parsed.some(m => m.id === savedActiveMuestra)) {
          setActiveMuestraId(savedActiveMuestra);
        } else if (parsed.length > 0) {
          setActiveMuestraId(parsed[0].id);
        }
      }

      // Initialize analytics and record the traffic session
      initGoogleAnalytics();
      logNewVisit();
    } catch (e) {
      console.warn('LocalStorage access is blocked in this sandbox frame');
    }
  }, []);

  // Sync to localStorage on update
  const saveProjectsToStorage = (updatedList: Project[]) => {
    setProjects(updatedList);
    try {
      localStorage.setItem('teje_projects', JSON.stringify(updatedList));
    } catch (e) {}
  };

  // ---- Muestras (tensión reutilizable) ----
  const saveMuestrasToStorage = (list: Muestra[]) => {
    setMuestras(list);
    try {
      localStorage.setItem('teje_muestras', JSON.stringify(list));
    } catch (e) {}
  };

  const persistActiveMuestra = (id: string | null) => {
    setActiveMuestraId(id);
    try {
      if (id) localStorage.setItem('teje_active_muestra_id', id);
      else localStorage.removeItem('teje_active_muestra_id');
    } catch (e) {}
  };

  const handleSelectMuestra = (id: string) => {
    if (soundEnabled) playClickSound();
    persistActiveMuestra(id);
  };

  const handleCreateMuestra = (data: Omit<Muestra, 'id' | 'createdAt'>) => {
    const nueva: Muestra = {
      ...data,
      name: data.name?.trim() || defaultMuestraName(data.needle, data.yarn),
      id: newMuestraId(),
      createdAt: Date.now(),
    };
    saveMuestrasToStorage([nueva, ...muestras]);
    persistActiveMuestra(nueva.id);
    trackEvent('muestra_creada', { needle: nueva.needle, yarn: nueva.yarn });
    return nueva;
  };

  const handleUpdateMuestra = (updated: Muestra) => {
    const list = muestras.map(m =>
      m.id === updated.id ? { ...updated, updatedAt: Date.now() } : m
    );
    saveMuestrasToStorage(list);
    trackEvent('muestra_editada', { id: updated.id });
  };

  const handleDeleteMuestra = (id: string) => {
    if (soundEnabled) playClickSound();
    const list = muestras.filter(m => m.id !== id);
    saveMuestrasToStorage(list);
    if (activeMuestraId === id) {
      persistActiveMuestra(list.length > 0 ? list[0].id : null);
    }
    trackEvent('muestra_eliminada', { id });
  };

  const handleSelectProject = (id: string) => {
    if (soundEnabled) playClickSound();
    setActiveProjectId(id);
    try {
      localStorage.setItem('teje_active_project_id', id);
    } catch (e) {}
  };

  const handleUpdateProject = (updatedProj: Project) => {
    const updatedList = projects.map(p => p.id === updatedProj.id ? updatedProj : p);
    saveProjectsToStorage(updatedList);
  };

  const handleCreateProject = (name: string, targetRows: number, targetStitches: number, gauge?: Gauge) => {
    if (soundEnabled) playClickSound();
    const newProj: Project = {
      id: 'proj-' + Math.random().toString(36).substring(2, 9),
      name,
      currentRows: 0,
      targetRows,
      targetStitches,
      createdAt: Date.now(),
      notes: gauge ? `Calculado para muestra de: ${gauge.stitches} pts x ${gauge.rows} vtas` : '',
      gauge,
    };
    const newList = [newProj, ...projects];
    saveProjectsToStorage(newList);
    setActiveProjectId(newProj.id);
    try {
      localStorage.setItem('teje_active_project_id', newProj.id);
    } catch (e) {}

    // Track manual project creation event
    trackEvent('proyecto_creado_manual', { name, targetRows, targetStitches });
  };

  const handleDeleteProject = (id: string) => {
    if (soundEnabled) playClickSound();
    const targetProj = projects.find(p => p.id === id);
    const newList = projects.filter(p => p.id !== id);
    saveProjectsToStorage(newList);
    if (activeProjectId === id) {
      const nextActive = newList.length > 0 ? newList[0].id : null;
      setActiveProjectId(nextActive);
      if (nextActive) {
        try {
          localStorage.setItem('teje_active_project_id', nextActive);
        } catch (e) {}
      } else {
        try {
          localStorage.removeItem('teje_active_project_id');
        } catch (e) {}
      }
    }

    // Track deletion action
    trackEvent('proyecto_eliminado', { id, name: targetProj?.name });
  };

  // Cross-navigation: calculate, then send direct to Row Counter
  const handleSendToCounter = (
    name: string,
    targetRows: number,
    targetStitches: number,
    gauge: Gauge,
    presetId: string,
    targetWidth: number,
    targetHeight: number
  ) => {
    // 1. Create project
    const newId = 'proj-' + Math.random().toString(36).substring(2, 9);
    const newProj: Project = {
      id: newId,
      name,
      currentRows: 0,
      targetRows,
      targetStitches,
      createdAt: Date.now(),
      notes: `Fórmula de Muestra: ${gauge.stitches} puntos y ${gauge.rows} vueltas en 10x10cm.\nTejido preparado para dar ancho de: ${Math.round((targetStitches * 10) / gauge.stitches)}cm.`,
      gauge,
      presetId,
      targetWidth,
      targetHeight
    };
    const newList = [newProj, ...projects];
    saveProjectsToStorage(newList);
    
    // 2. Select as active
    setActiveProjectId(newId);
    try {
      localStorage.setItem('teje_active_project_id', newId);
    } catch (e) {}

    setIsComingFromCalculator(true);

    // Track calculations metric
    trackEvent('calcular_puntos', { name, targetRows, targetStitches, targetWidth, targetHeight, presetId });

    // 3. Switch tab beautifully
    setActiveTab('counter');
    playSuccessChime();
  };

  // Sound handler
  const toggleSound = () => {
    const val = !soundEnabled;
    setSoundEnabled(val);
    try {
      localStorage.setItem('teje_sound_enabled', String(val));
    } catch (e) {}
    if (val) {
      setTimeout(() => playClickSound(), 50);
    }
  };

  return (
    <div id="yarn-app-container" className="min-h-screen bg-[#FDFBF7] text-[#4A443F] pb-16 font-sans">
      
      {/* HEADER BAR */}
      <header className="bg-white border-b-2 border-[#EAE0D5] sticky top-0 z-50 shadow-xs">
        <div id="header-wrapper" className="max-w-6xl mx-auto px-4 py-3 md:py-4 flex justify-between items-center">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#A67C52] flex items-center justify-center text-2xl shadow-xs select-none">
              🧶
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-serif font-bold text-[#4A443F] tracking-tight leading-none">
                Tejemática
              </h1>
              <span className="text-[10px] md:text-xs text-[#7D6B5D] font-medium tracking-wide block mt-1">
                Calculadora de puntos y contador de vueltas acompasado
              </span>
            </div>
          </div>

          {/* Sound option */}
          <button
            id="toggle-sound-button"
            onClick={toggleSound}
            className={`cursor-pointer p-2 rounded-full border transition-all flex items-center gap-1.5 px-3 py-1.5 ${
              soundEnabled 
                ? 'bg-[#F7F1E9] border-[#D5C7B8] text-[#A67C52] hover:bg-[#EAE0D5]' 
                : 'bg-gray-100 border-gray-200 text-gray-400 hover:bg-gray-200'
            }`}
            title={soundEnabled ? "Mudos los clics" : "Activar sonido de clics"}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold leading-none hidden sm:inline">Sonido activo</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold leading-none hidden sm:inline">Sonido mudo</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* PRIMARY CONTEXT */}
      <main className="max-w-6xl mx-auto px-4 mt-6">
        
        {/* WELCOME / EXPLANATORY HERO BANNER FOR SENIORS */}
        <div className="relative overflow-hidden bg-[#F7F1E9] border-2 border-[#EAE0D5] p-5 md:p-6 rounded-3xl shadow-[0_10px_30px_rgba(166,124,82,0.03)] mb-5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="space-y-1.5 max-w-2xl text-center sm:text-left">
            <span className="text-[10px] font-bold text-[#7D6B5D] bg-white/60 px-2.5 py-0.5 rounded-full border border-white/80">
              Hecho para la familia tejedora
            </span>
            <h2 className="text-xl md:text-2xl font-serif font-bold text-[#4A443F] leading-tight">
              Mesa de tejido digital
            </h2>
            <p className="text-xs md:text-sm text-[#7D6B5D] font-semibold leading-relaxed">
              Esta herramienta te ayuda a realizar de manera muy simple y sin matemáticas complicadas el cálculo de tu labor.
            </p>
          </div>
          <div className="text-4xl md:text-5xl animate-pulse select-none filter drop-shadow-xs">
            🪡🐑
          </div>
        </div>

        {/* PRIMARY TAB NAVIGATION */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#EAE0D5] rounded-2xl mb-5 shadow-inner">
          
          {/* Tab 1: Calculator */}
          <button
            id="tab-btn-calculator"
            onClick={() => { 
              if (soundEnabled) playClickSound(); 
              setIsComingFromCalculator(false); 
              setActiveTab('calculator');
              trackEvent('cambiar_tab', { tab: 'calculator' });
            }}
            className={`font-semibold text-xs md:text-sm py-2.5 px-2 rounded-xl transition-all cursor-pointer flex flex-row items-center justify-center gap-1.5 select-none ${
              activeTab === 'calculator'
                ? 'bg-white text-[#4A443F] shadow-xs'
                : 'text-[#7D6B5D] hover:bg-white/30'
            }`}
          >
            <Ruler className="w-3.5 h-3.5 text-[#A67C52] shrink-0" />
            <span className="hidden sm:inline">1. Calcular puntos</span>
            <span className="inline sm:hidden text-[11px]">Puntos</span>
          </button>

          {/* Tab 2: Row Counter */}
          <button
            id="tab-btn-counter"
            onClick={() => { 
              if (soundEnabled) playClickSound(); 
              setIsComingFromCalculator(false); 
              setActiveTab('counter');
              trackEvent('cambiar_tab', { tab: 'counter' });
            }}
            className={`font-semibold text-xs md:text-sm py-2.5 px-2 rounded-xl transition-all cursor-pointer flex flex-row items-center justify-center gap-1.5 select-none ${
              activeTab === 'counter'
                ? 'bg-white text-[#4A443F] shadow-xs'
                : 'text-[#7D6B5D] hover:bg-white/30'
            }`}
          >
            <span className="text-sm shrink-0">🧶</span>
            <span className="hidden sm:inline">2. Tejidos</span>
            <span className="inline sm:hidden text-[11px]">Tejidos</span>
            {projects.some(p => p.currentRows > 0) && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#A67C52] block animate-ping shrink-0"></span>
            )}
          </button>

          {/* Tab 3: Guide/Library of Stitches */}
          <button
            id="tab-btn-disminuciones"
            onClick={() => { 
              if (soundEnabled) playClickSound(); 
              setIsComingFromCalculator(false); 
              setActiveTab('disminuciones');
              trackEvent('cambiar_tab', { tab: 'disminuciones' });
            }}
            className={`font-semibold text-xs md:text-sm py-2.5 px-2 rounded-xl transition-all cursor-pointer flex flex-row items-center justify-center gap-1.5 select-none ${
              activeTab === 'disminuciones'
                ? 'bg-white text-[#4A443F] shadow-xs'
                : 'text-[#7D6B5D] hover:bg-white/30'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#A67C52] shrink-0" />
            <span className="hidden sm:inline">3. Guía de puntos</span>
            <span className="inline sm:hidden text-[11px]">Guía</span>
          </button>

        </div>

        {/* ACTIVE TAB SPACE */}
        <div id="tab-content" className="min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'calculator' && (
                <StitchCalculator
                  onSendToCounter={handleSendToCounter}
                  muestras={muestras}
                  activeMuestraId={activeMuestraId}
                  onSelectMuestra={handleSelectMuestra}
                  onCreateMuestra={handleCreateMuestra}
                  onUpdateMuestra={handleUpdateMuestra}
                  onDeleteMuestra={handleDeleteMuestra}
                />
              )}

              {activeTab === 'counter' && (
                <RowCounter
                  projects={projects}
                  activeProjectId={activeProjectId}
                  onSelectProject={handleSelectProject}
                  onUpdateProject={handleUpdateProject}
                  onCreateProject={handleCreateProject}
                  onDeleteProject={handleDeleteProject}
                  onSwitchTab={setActiveTab}
                  isComingFromCalculator={isComingFromCalculator}
                  setIsComingFromCalculator={setIsComingFromCalculator}
                />
              )}

              {activeTab === 'disminuciones' && (
                <KnitTutorial />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="max-w-6xl mx-auto px-4 mt-16 border-t border-[#EAE0D5] pt-6 pb-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#7D6B5D] text-center sm:text-left select-none">
        <div className="font-medium leading-relaxed">
          <span>Hecho para tejer hermosas prendas de lana con </span>
          <Heart className="inline-block w-3.5 h-3.5 fill-[#A67C52] text-[#A67C52] mx-0.5 align-middle" />
          <span> por tejedores reales.</span>
        </div>
        <div 
          onClick={() => {
            const next = devClicks + 1;
            if (next >= 5) {
              setDevClicks(0);
              setShowDevModal(true);
              playSuccessChime();
            } else {
              setDevClicks(next);
              if (soundEnabled) playClickSound();
            }
          }}
          className="font-semibold cursor-pointer py-1.5 px-2.5 hover:bg-[#FAF9F5] hover:text-[#4A443F] rounded-lg border border-transparent hover:border-[#EAE0D5] transition-all duration-200 select-none flex items-center gap-1.5"
          title="Haz click 5 veces para ver métricas de tráfico y analíticas locales"
        >
          <BarChart3 className="w-3.5 h-3.5 text-[#A67C52]" />
          <span>Tejemática v2.0 - ¡que tus agujas nunca se detengan!</span>
        </div>
      </footer>

      {/* HIDDEN LOGS / REAL-TIME ANALYTICS DRAWER & MODAL OVERLAY */}
      <AnimatePresence>
        {showDevModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fadeIn">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl border border-[#EAE0D5] shadow-2xl max-w-2xl w-full p-6 md:p-8 overflow-hidden flex flex-col max-h-[85vh] text-left"
            >
              <div className="flex items-center justify-between border-b border-[#EAE0D5] pb-4 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FAF9F5] border border-[#EAE0D5] flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-[#A67C52]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-[#4A443F]">
                      Estadísticas de Tráfico y Telemetría
                    </h3>
                    <p className="text-[11px] text-[#7D6B5D] font-medium">
                      Seguimiento de comportamiento para tu aplicación de tejido
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => { if (soundEnabled) playClickSound(); setShowDevModal(false); }}
                  className="p-1 px-2 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-lg transition-colors cursor-pointer text-sm font-bold flex items-center gap-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* STATS HIGHLIGHT COMPONENTGRID */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <div className="bg-[#FAF9F5] border border-[#EAE0D5] p-3 rounded-2xl text-center">
                  <span className="text-[10px] font-bold text-[#7D6B5D] block uppercase tracking-wider">Visitas Totales</span>
                  <span className="text-2xl font-serif font-bold text-[#4A443F] mt-1 block">
                    {getLocalTelemetry().visits}
                  </span>
                </div>
                <div className="bg-[#FAF9F5] border border-[#EAE0D5] p-3 rounded-2xl text-center">
                  <span className="text-[10px] font-bold text-[#7D6B5D] block uppercase tracking-wider">Cálculos Realizados</span>
                  <span className="text-2xl font-serif font-bold text-[#4A443F] mt-1 block">
                    {getLocalTelemetry().calculations}
                  </span>
                </div>
                <div className="bg-[#FAF9F5] border border-[#EAE0D5] p-3 rounded-2xl text-center">
                  <span className="text-[10px] font-bold text-[#7D6B5D] block uppercase tracking-wider">Tejidos Locales</span>
                  <span className="text-2xl font-serif font-bold text-[#4A443F] mt-1 block">
                    {projects.length}
                  </span>
                </div>
                <div className="bg-[#FAF9F5] border border-[#EAE0D5] p-3 rounded-2xl text-center">
                  <span className="text-[10px] font-bold text-[#7D6B5D] block uppercase tracking-wider">Clicks Capturados</span>
                  <span className="text-2xl font-serif font-bold text-[#4A443F] mt-1 block">
                    {getLocalTelemetry().clicks}
                  </span>
                </div>
              </div>

              {/* REALTIME TRACING FEED */}
              <div className="flex-1 overflow-y-auto mb-5 bg-gray-50 border border-gray-100 p-4 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-gray-600 flex items-center gap-1.5 uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse block"></span>
                    Terminal de Eventos Recientes
                  </span>
                  <span className="text-[10px] font-mono text-gray-400">Canal: Local LocalStorage</span>
                </div>
                
                {getLocalTelemetry().eventsLog.length === 0 ? (
                  <p className="text-xs text-gray-400 italic py-6 text-center">No hay eventos guardados aún en este navegador.</p>
                ) : (
                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 font-mono text-[11px] leading-relaxed select-text">
                    {getLocalTelemetry().eventsLog.map((log, idx) => (
                      <div key={idx} className="border-b border-gray-100 pb-1.5 last:border-0 flex items-start gap-2">
                        <span className="text-gray-400 shrink-0 select-none">[{log.timestamp}]</span>
                        <div className="flex-1">
                          <span className="text-brown-700 font-bold bg-[#FAF9F5] px-1 rounded border border-[#EAE0D5]/50">{log.eventName}</span>
                          {log.params && Object.keys(log.params).length > 0 && (
                            <span className="text-gray-500 ml-1">
                              {JSON.stringify(log.params)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* GA4 PASTE INFORMATION DEPLOY INFO */}
              <div className="bg-yellow-50/70 border border-yellow-100 p-4 rounded-2xl text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-yellow-800">
                  <ShieldCheck className="w-4 h-4 text-[#A67C52]" />
                  <span>¿Cómo medir tráfico con Google Analytics real?</span>
                </div>
                <p className="text-yellow-900/80 font-medium leading-relaxed">
                  Para ver quiénes ingresan de qué ciudades o países en tiempo real, solo haz lo siguiente:
                </p>
                <ol className="list-decimal pl-4 space-y-0.5 text-yellow-900/80 font-medium leading-relaxed">
                  <li>Ve a <a href="https://analytics.google.com" target="_blank" rel="noreferrer" className="underline font-bold text-yellow-900 hover:text-[#A67C52]">Google Analytics</a> y crea una propiedad gratis.</li>
                  <li>Copia tu <b>ID de medición</b> (tiene formato <code className="bg-white/80 px-1 rounded border border-yellow-200">G-XXXXXXXXXX</code>).</li>
                  <li>Agrégalo o pégalo en tu panel de variables de entorno de la app con el nombre de variable: <b>VITE_GA_MEASUREMENT_ID</b>.</li>
                </ol>
                <div className="text-[10px] text-yellow-800/70 pt-1 font-semibold flex items-center gap-1">
                  <span>●</span> El sistema cargará el script de seguimiento oficial automáticamente al detectar la variable.
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
