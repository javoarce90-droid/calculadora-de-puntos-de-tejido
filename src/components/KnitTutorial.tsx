import React, { useState } from 'react';
import { BookOpen, Search, Youtube, Sparkles, Star, ChevronDown, ChevronUp, AlertCircle, Play, Heart, HelpCircle } from 'lucide-react';
import { playClickSound } from './AudioFeedback';

interface StitchGuide {
  id: string;
  name: string;
  alias: string;
  difficulty: 'Principiante' | 'Intermedio' | 'Avanzado';
  description: string;
  instructions: string[];
  grandmaSecret: string;
  youtubeId?: string;
  youtubeUrl: string;
  tags: string[];
  icon: string;
}

const STITCH_DATA: StitchGuide[] = [
  {
    id: 'bobo',
    name: 'Punto Santa Clara',
    alias: 'Punto Bobo o de Musgo',
    difficulty: 'Principiante',
    description: 'El punto más tradicional, noble y sencillo de todos. Es el mejor punto para arrancar cualquier proyecto porque no se enrosca, queda esponjoso y reversible.',
    instructions: [
      'Hilera 1 (derecho): Teje todos los puntos al derecho.',
      'Hilera 2 (revés): Teje todos los puntos al derecho (sí, ¡exactamente igual que la hilera anterior!).',
      'Repite estas dos hileras hasta alcanzar el largo deseado.'
    ],
    grandmaSecret: 'Por ser un punto muy elástico a lo alto, suele requerir más cantidad de vueltas que el punto Jersey para alcanzar la misma medida. ¡Mide tu muestra de tensión sin estirarla!',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+tejer+punto+santa+clara+dos+agujas',
    tags: ['Reversible', 'Bordes', 'Abrigo'],
    icon: '🪵'
  },
  {
    id: 'jersey',
    name: 'Punto Jersey',
    alias: 'Punto Liso o Stockinette',
    difficulty: 'Principiante',
    description: 'La textura clásica de los suéteres. Es un punto liso por delante con forma de pequeñas "V" cruzadas y con rulos marcados por el revés.',
    instructions: [
      'Hilera 1 (derecho): Teje todos los puntos al derecho.',
      'Hilera 2 (revés): Teje todos los puntos al revés.',
      'Repite intercalando una hilera al derecho y una al revés.'
    ],
    grandmaSecret: 'Este punto se enrosca naturalmente en sus extremos inferiores y laterales. Para evitarlo, teje siempre un borde de 4 o 5 puntos en Punto Santa Clara o Elástico en las orillas.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+tejer+punto+jersey+dos+agujas',
    tags: ['Liso', 'Prendas', 'Clásico'],
    icon: '🍃'
  },
  {
    id: 'elastico',
    name: 'Punto Elástico 1x1',
    alias: 'Punto Canalé simple',
    difficulty: 'Principiante',
    description: 'Ideal para puños, cuellos y cinturas. Crea rayas verticales elásticas que se adaptan suavemente al cuerpo.',
    instructions: [
      'Hilera 1 (derecho): Teje [1 punto derecho, 1 punto revés] y repite esta secuencia hasta el final de la hilera.',
      'Hilera 2 (revés): Teje los puntos "como se presentan". Si el punto tiene forma de espiga "V", téjelo al derecho; si tiene un rulo, téjelo al revés.',
      'Repite estas secuencias alineando los derechos sobre derechos y revés sobre revés.'
    ],
    grandmaSecret: 'Para que el elástico quede súper prolijo y firme, utiliza agujas medio número o un número más chicas de lo que usarías para el resto del tejido.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+tejer+punto+elastico+1x1',
    tags: ['Ajuste', 'Puños', 'Flexible'],
    icon: '🪗'
  },
  {
    id: 'arroz',
    name: 'Punto Arroz',
    alias: 'Grano de arroz tradicional',
    difficulty: 'Intermedio',
    description: 'Una textura granulada preciosa y muy firme. No se deforma, es completamente reversible y es ideal para saquitos de bebés, bufandas y bordes decorativos.',
    instructions: [
      'Hilera 1 (derecho): Teje y alterna [1 punto derecho, 1 punto revés] hasta terminar la vuelta.',
      'Hilera 2 (revés): Teje lo contrario de lo que ves. Si se presenta un punto derecho (espiga), téjelo al revés; si se presenta un punto revés (rulo), téjelo al derecho.',
      'Repite "desfasando" los puntos en cada vuelta.'
    ],
    grandmaSecret: 'Si tienes un número impar de puntos montados, la secuencia es súper fácil: ¡empiezas cada hilera siempre tejiendo 1 punto derecho!',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+tejer+punto+arroz+dos+agujas',
    tags: ['Granulado', 'Reversible', 'Firme'],
    icon: '🍚'
  },
  {
    id: 'trenza',
    name: 'Punto Trenza / Ocho',
    alias: 'Cruces y Torsiones básicos',
    difficulty: 'Avanzado',
    description: 'Un punto con relieve hermoso que simula cuerdas trenzadas tridimensionales. Utiliza cruces de puntos usando una aguja auxiliar detrás o delante de la labor.',
    instructions: [
      'Monta una cantidad de puntos múltiplo de 8 para la trenza, rodeados de puntos revés para realzar la figura.',
      'Hileras 1 a 5: Teje los 8 puntos centrales en punto Jersey (derecho en el frente, revés en la espalda).',
      'Hilera 6 (cruce): Pasa 4 puntos a la aguja auxiliar y déjalos en espera por detrás de tu tejido. Teje los siguientes 4 puntos al derecho, y luego teje al derecho los 4 puntos que habías dejado en espera.',
      'Repite tejiendo varias vueltas rectas de jersey antes de volver a realizar el cruce.'
    ],
    grandmaSecret: 'Las trenzas "encogen" mucho el ancho del tejido. Al calcular tu muestra para una bufanda con trenzas, ten en cuenta que necesitarás montar un 20% más de puntos de lo habitual.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+tejer+punto+trenza+ocho+dos+agujas',
    tags: ['Relieve', 'Abrigo', 'Elegante'],
    icon: '🥨'
  }
];

export default function KnitTutorial() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('Todos');
  const [expandedId, setExpandedId] = useState<string | null>('bobo');

  const filteredStitches = STITCH_DATA.filter((stitch) => {
    const matchesSearch = 
      stitch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stitch.alias.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stitch.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stitch.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesDifficulty = selectedDifficulty === 'Todos' || stitch.difficulty === selectedDifficulty;

    return matchesSearch && matchesDifficulty;
  });

  const toggleExpand = (id: string) => {
    playClickSound();
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="bg-white p-5 md:p-6 rounded-[24px] shadow-[0_10px_30px_rgba(166,124,82,0.03)] border border-[#EAE0D5] flex flex-col md:flex-row items-center gap-5 justify-between">
        <div className="space-y-1.5 text-center md:text-left max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#F7F1E9] rounded-full text-[10px] font-bold text-[#A67C52] border border-[#EAE0D5]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Biblioteca de Tejido</span>
          </div>
          <h2 className="text-xl md:text-2xl font-serif font-bold text-[#4A443F]">
            Guía de Puntos y Tutoriales
          </h2>
          <p className="text-xs md:text-sm text-[#7D6B5D] leading-relaxed">
            Explora las texturas más bellas del tejido a dos agujas. Aprende su paso a paso, trucos ancestrales de abuelas tejedoras y practica a tu ritmo.
          </p>
        </div>
        <div className="flex gap-2">
          {['Todos', 'Principiante', 'Intermedio', 'Avanzado'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => { setSelectedDifficulty(lvl); playClickSound(); }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer select-none ${
                selectedDifficulty === lvl
                  ? 'bg-[#A67C52] text-white shadow-xs'
                  : 'bg-[#F7F1E9] text-[#7D6B5D] border border-[#EAE0D5]/50 hover:bg-[#EAE0D5]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* SEARCH AND GRID */}
      <div className="space-y-4">
        <div className="relative max-w-md mx-auto">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-[#7D6B5D]/60">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar punto (ej. Jersey, Bobo, elástico)..."
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white border border-[#D5C7B8] focus:border-[#A67C52] focus:outline-hidden text-xs md:text-sm font-semibold text-[#4A443F]"
          />
        </div>

        {filteredStitches.length === 0 ? (
          <div className="bg-white/50 p-10 rounded-2xl border border-dashed border-[#D5C7B8] text-center text-sm text-[#7D6B5D] space-y-1.5">
            <HelpCircle className="w-8 h-8 text-[#A67C52] mx-auto opacity-50" />
            <p className="font-bold">No encontramos el punto que buscas</p>
            <p className="text-xs">Prueba escribiendo otra palabra o cambiando el filtro de nivel.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredStitches.map((stitch) => {
              const isExpanded = expandedId === stitch.id;
              return (
                <div 
                  key={stitch.id}
                  className={`bg-white rounded-[24px] border transition-all duration-300 overflow-hidden flex flex-col justify-between ${
                    isExpanded 
                      ? 'border-[#A67C52] ring-1 ring-[#A67C52]/20 shadow-md transform -translate-y-0.5' 
                      : 'border-[#EAE0D5] hover:border-[#D5C7B8] shadow-xs'
                  }`}
                >
                  <div className="p-4 md:p-5 space-y-3.5">
                    
                    {/* Header: Icon, Name and Tag */}
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3 items-center">
                        <span className="text-3xl select-none" role="img" aria-label={stitch.name}>
                          {stitch.icon}
                        </span>
                        <div>
                          <h3 id={`title-${stitch.id}`} className="font-serif font-bold text-base md:text-lg text-[#4A443F]">
                            {stitch.name}
                          </h3>
                          <p className="text-[11px] font-semibold text-[#8D653E]">{stitch.alias}</p>
                        </div>
                      </div>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                        stitch.difficulty === 'Principiante' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : stitch.difficulty === 'Intermedio'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}>
                        {stitch.difficulty}
                      </span>
                    </div>

                    {/* Brief description */}
                    <p className="text-xs text-[#7D6B5D] leading-relaxed">
                      {stitch.description}
                    </p>

                    {/* Tags row */}
                    <div className="flex flex-wrap gap-1">
                      {stitch.tags.map(t => (
                        <span key={t} className="text-[9px] font-bold text-[#625345] bg-[#FAF7F2] p-1 rounded-md border border-[#EAE0D5]/40">
                          #{t}
                        </span>
                      ))}
                    </div>

                    {/* Expanded Step-by-Step Instructions */}
                    {isExpanded && (
                      <div className="pt-4 border-t border-[#F3EDE6] space-y-3 animate-fadeIn">
                        
                        {/* Step list */}
                        <div className="space-y-2">
                          <h4 className="text-[11px] font-bold text-[#4A443F] uppercase tracking-wider">Cómo se teje (Paso a paso)</h4>
                          <ol className="space-y-1.5">
                            {stitch.instructions.map((step, idx) => (
                              <li key={idx} className="flex gap-2 text-xs text-[#5D4E41] leading-relaxed">
                                <span className="font-bold text-[#A67C52] shrink-0">{idx + 1}.</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        {/* Grandma secret note */}
                        <div className="p-3 bg-[#FCFAF6] rounded-xl border border-[#A67C52]/10 space-y-1 text-xs">
                          <div className="flex items-center gap-1.5 text-[#8D653E]">
                            <Heart className="w-3.5 h-3.5 fill-[#8D653E]" />
                            <span className="font-serif font-bold text-[11px]">Secreto de Abuela Tejedora</span>
                          </div>
                          <p className="text-[11px] text-[#7D6B5D] leading-normal font-medium">
                            {stitch.grandmaSecret}
                          </p>
                        </div>

                        {/* Dynamic future link warning */}
                        <div className="flex gap-2">
                          <a 
                            href={stitch.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2 px-3 rounded-xl bg-[#F0E6DB]/50 border border-[#D5C7B8]/40 hover:bg-[#F2ECE4] text-xs font-semibold text-[#8D653E] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
                          >
                            <Play className="w-3 h-3 text-[#A67C52] fill-[#A67C52]" />
                            <span>Buscar video en YouTube</span>
                          </a>
                        </div>

                      </div>
                    )}

                  </div>

                  {/* Expand button footer */}
                  <div className="border-t border-[#F3EDE6] px-4 py-2.5 bg-[#FCFAF7] flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => toggleExpand(stitch.id)}
                      className="text-[11px] font-bold text-[#A67C52] hover:text-[#8D653E] inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>{isExpanded ? 'Ver menos detalles ▲' : '💡 Ver paso a paso y secreto ▼'}</span>
                    </button>
                    <span className="text-[10px] text-[#7D6B5D] font-medium italic">Dos agujas / Palillos</span>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK KNITTING TIPS FOOTER SECTION */}
      <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#D5C7B8] flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-[#A67C52] mt-0.5 shrink-0" />
        <div className="space-y-1">
          <h4 className="font-serif font-bold text-xs text-[#4A443F]">¿Tienes un patrón en mente y no sabes qué punto usar?</h4>
          <p className="text-[11px] text-[#7D6B5D] leading-relaxed">
            Te sugerimos empezar tejiendo una muestra simple de 10x10 cm en <strong>Punto Santa Clara</strong> o <strong>Punto Jersey</strong> como base. Son las mejores referencias para calibrar tus manos, calcular la elasticidad del hilado y transferir los conteos al contador de vueltas.
          </p>
        </div>
      </div>

    </div>
  );
}
