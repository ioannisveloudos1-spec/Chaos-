import React, { useRef, useState } from 'react';
import {
  CATEGORIES_META,
  MYTH_ENTITIES,
  MythEntity
} from '../data/mythologyData';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Printer,
  Sparkles,
  ArrowDown,
  ArrowRight,
  ShieldCheck,
  Compass,
  Crown,
  BookOpen
} from 'lucide-react';

interface StaticGenealogyMapProps {
  onSelectEntity: (id: string) => void;
  onNavigateToTree: (id: string) => void;
}

export const StaticGenealogyMap: React.FC<StaticGenealogyMapProps> = ({
  onSelectEntity,
  onNavigateToTree
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'DIVINE' | 'HELLENIC' | 'SACRED'>('ALL');

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.15, 1.8));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.15, 0.6));
  const handleResetZoom = () => setZoomLevel(1);

  const handlePrint = () => {
    window.print();
  };

  // Group entities by generation level
  const generationGroups = [
    {
      level: 0,
      title: 'ΕΠΙΠΕΔΟ 0: ΤΟ ΚΟΣΜΙΚΟ ΧΑΟΣ & ΟΙ ΠΡΩΤΑΡΧΙΚΕΣ ΑΡΧΕΣ',
      description: 'Η αείζωος πηγή της ύπαρξης και οι θεμέλιοι λίθοι του Σύμπαντος.',
      color: 'from-indigo-950 via-slate-900 to-indigo-950',
      borderColor: 'border-indigo-500/50',
      badgeBg: 'bg-indigo-900 text-indigo-200 border-indigo-700',
      ids: ['chaos', 'gaia', 'uranus', 'eros']
    },
    {
      level: 1,
      title: 'ΕΠΙΠΕΔΟ 1: Η ΤΙΤΑΝΙΚΗ ΓΕΝΕΑ & ΟΙ ΚΟΣΜΙΚΕΣ ΔΥΝΑΜΕΙΣ',
      description: 'Οι πρώτες οργανωμένες αρχές του χρόνου, της μνήμης, της σκέψης και των στοιχείων.',
      color: 'from-amber-950 via-slate-900 to-amber-950',
      borderColor: 'border-amber-500/50',
      badgeBg: 'bg-amber-900 text-amber-200 border-amber-700',
      ids: ['cronus', 'rhea', 'iapetus', 'metis', 'mnemosyne', 'oceanus']
    },
    {
      level: 2,
      title: 'ΕΠΙΠΕΔΟ 2: ΟΙ ΠΡΩΤΟΙ ΟΛΥΜΠΙΟΙ ΘΕΟΙ & Ο ΠΡΟΜΗΘΕΥΣ',
      description: 'Η καθιέρωση της κοσμικής τάξης και η σπίθα του ανθρώπινου πνεύματος.',
      color: 'from-blue-950 via-slate-900 to-sky-950',
      borderColor: 'border-blue-500/50',
      badgeBg: 'bg-blue-900 text-sky-200 border-blue-700',
      ids: ['zeus', 'hera', 'demeter', 'poseidon', 'hades', 'hestia', 'prometheus']
    },
    {
      level: 3,
      title: 'ΕΠΙΠΕΔΟ 3: ΟΙ ΝΕΩΤΕΡΟΙ ΟΛΥΜΠΙΟΙ & Η ΑΝΘΡΩΠΟΓΟΝΙΑ (ΔΕΥΚΑΛΙΩΝ)',
      description: 'Το φως της σοφίας, της αρμονίας και η αναγέννηση της ανθρωπότητας μετά τον κατακλυσμό.',
      color: 'from-sky-950 via-slate-900 to-blue-950',
      borderColor: 'border-sky-500/50',
      badgeBg: 'bg-sky-900 text-sky-200 border-sky-700',
      ids: ['athena', 'apollo', 'artemis', 'ares', 'aphrodite', 'hephaestus', 'hermes', 'dionysus', 'deucalion', 'pyrra']
    },
    {
      level: 4,
      title: 'ΕΠΙΠΕΔΟ 4: ΟΙ ΓΕΝΑΡΧΕΣ ΤΩΝ ΕΛΛΗΝΩΝ & ΤΩΝ ΓΡΑΙΚΩΝ',
      description: 'Η ρίζα του Ελληνικού Γένους, η θέσπιση του ονόματος «Έλληνες» και «Γραικοί».',
      color: 'from-blue-900 via-indigo-950 to-blue-950',
      borderColor: 'border-blue-400/60',
      badgeBg: 'bg-blue-800 text-blue-100 border-blue-600',
      ids: ['hellen', 'graecus', 'orseis', 'pandora_daughter']
    },
    {
      level: 5,
      title: 'ΕΠΙΠΕΔΟ 5: ΤΑ ΤΕΣΣΕΡΑ ΚΥΡΙΑ ΕΛΛΗΝΙΚΑ ΦΥΛΑ',
      description: 'Αιολείς, Δωριείς, Ίωνες, Αχαιοί — Η διασπορά και διαμόρφωση του Ελληνικού Κόσμου.',
      color: 'from-emerald-950 via-slate-900 to-teal-950',
      borderColor: 'border-emerald-500/50',
      badgeBg: 'bg-emerald-900 text-emerald-200 border-emerald-700',
      ids: ['aeolus', 'dorus', 'xuthus', 'ion', 'achaeus']
    },
    {
      level: 6,
      title: 'ΕΠΙΠΕΔΟ 6: ΟΙ ΗΡΩΙΚΕΣ ΔΥΝΑΣΤΕΙΕΣ & ΑΡΧΑΙΑ ΚΕΝΤΡΑ (ΑΙΑΚΙΔΕΣ & ΗΡΑΚΛΕΙΔΕΣ)',
      description: 'Ηράκλειοι άθλοι, Αιακίδες (Τελαμών, Αίας Σαλαμίνας, Αχιλλεύς), Δαναϊκές παραδόσεις και τα ιερά κέντρα.',
      color: 'from-purple-950 via-slate-900 to-purple-950',
      borderColor: 'border-purple-500/50',
      badgeBg: 'bg-purple-900 text-purple-200 border-purple-700',
      ids: ['perseus', 'heracles', 'telamon', 'ajax', 'achilles', 'danaus', 'solymos']
    },
    {
      level: 7,
      title: 'ΕΠΙΠΕΔΟ 7: Η ΠΛΗΡΩΣΙΣ ΤΩΝ ΘΕΙΩΝ ΑΡΧΩΝ & Ο ΤΡΙΠΛΟΣ ΛΟΓΟΣ',
      description: 'Η ενσάρκωση των ελληνικών θείων αρχών: Η Παναγία στην Έφεσο και ο Ιησούς Χριστός ως ο Τριπλός Λόγος (1119 = ΙΩΑΝΝΗΣ).',
      color: 'from-amber-950 via-yellow-950 to-amber-950',
      borderColor: 'border-amber-400',
      badgeBg: 'bg-amber-800 text-amber-100 border-amber-500',
      ids: ['theotokos_maria', 'jesus_logos', 'john_theologian']
    }
  ];

  // Entity lookup helper
  const getEntity = (id: string): MythEntity | undefined => {
    return MYTH_ENTITIES.find(e => e.id === id);
  };

  return (
    <div className="flex flex-col gap-5 bg-white border-2 border-slate-200/90 rounded-2xl p-3 sm:p-6 shadow-md">
      {/* Top Map Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 text-blue-950 shadow-md">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-serif-greek text-blue-950 flex items-center gap-2">
                Σταθερός Γενεαλογικός Άτλας & Υπόμνημα
              </h2>
              <p className="text-xs text-slate-600">
                Πλήρης χαρτογράφηση της αρχέγονης συνέχειας: Από το Χάος στους Ολύμπιους, στον Έλληνα & στην Πλήρωση των Θείων Αρχών.
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Zoom controls */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={handleZoomIn}
              className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 transition-colors"
              title="Μεγέθυνση (+)"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] text-slate-600 font-semibold">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={handleZoomOut}
              className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 transition-colors"
              title="Σμίκρυνση (-)"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 transition-colors ml-0.5"
              title="Επαναφορά 100%"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setActiveFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeFilter === 'ALL'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-900'
              }`}
            >
              Όλα
            </button>
            <button
              onClick={() => setActiveFilter('DIVINE')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeFilter === 'DIVINE'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-900'
              }`}
            >
              Θεογονία
            </button>
            <button
              onClick={() => setActiveFilter('HELLENIC')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeFilter === 'HELLENIC'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-900'
              }`}
            >
              Έλλην & Φύλα
            </button>
            <button
              onClick={() => setActiveFilter('SACRED')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                activeFilter === 'SACRED'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-900'
              }`}
            >
              Θεία Σοφία
            </button>
          </div>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
            title="Εκτύπωση / Αποθήκευση ως PDF"
          >
            <Printer className="w-3.5 h-3.5 text-blue-900" />
            <span className="hidden sm:inline">Εκτύπωση</span>
          </button>
        </div>
      </div>

      {/* Main Static Chart Viewport */}
      <div className="w-full overflow-x-auto overflow-y-visible pb-4 pt-1">
        <div
          ref={mapContainerRef}
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center' }}
          className="transition-transform duration-200 min-w-[850px] flex flex-col gap-6 p-4 sm:p-6 bg-slate-900 text-white rounded-2xl border-4 border-amber-500/80 shadow-2xl relative"
        >
          {/* Classical Ornate Border Header */}
          <div className="text-center relative py-3 border-b-2 border-amber-500/60">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-blue-950 border border-amber-400 text-amber-300 text-xs font-bold uppercase tracking-widest mb-1 shadow-md">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>ΑΥΘΕΝΤΙΚΟΣ ΧΑΡΤΗΣ ΕΛΛΗΝΙΚΗΣ ΓΕΝΕΑΛΟΓΙΑΣ & ΘΕΟΓΟΝΙΑΣ</span>
              <Crown className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-serif-greek text-amber-300 tracking-wider drop-shadow-md">
              «ΕΓΩ ΕΙΜΙ Η ΡΙΖΑ»
            </h1>
            <p className="text-xs text-sky-200/90 font-serif-greek italic max-w-2xl mx-auto mt-1">
              Η κοσμική διαδοχή από την Κοσμογονία του Ησιόδου έως τη γένεση των Ελληνικών Φύλων και την Πλήρωση του Τριπλού Λόγου.
            </p>
          </div>

          {/* Generational Tiers Flow */}
          <div className="flex flex-col gap-6 relative">
            {generationGroups.map((group, gIdx) => {
              // Apply filter
              if (activeFilter === 'DIVINE' && group.level > 3) return null;
              if (activeFilter === 'HELLENIC' && (group.level < 3 || group.level > 6)) return null;
              if (activeFilter === 'SACRED' && group.level !== 0 && group.level !== 2 && group.level !== 7) return null;

              return (
                <div key={group.level} className="flex flex-col gap-2 relative">
                  {/* Generational Header Banner */}
                  <div className={`p-2.5 rounded-xl bg-gradient-to-r ${group.color} border-2 ${group.borderColor} flex flex-col sm:flex-row sm:items-center justify-between gap-1 shadow-md`}>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${group.badgeBg}`}>
                        ΓΕΝΕΑ {group.level}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold font-serif-greek text-amber-300">
                        {group.title}
                      </h3>
                    </div>
                    <span className="text-[10px] text-slate-300 italic font-serif-greek">
                      {group.description}
                    </span>
                  </div>

                  {/* Entities Grid for this generation */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                    {group.ids.map(id => {
                      const entity = getEntity(id);
                      if (!entity) return null;

                      const isHighlighted = ['chaos', 'zeus', 'hellen', 'graecus', 'theotokos_maria', 'jesus_logos'].includes(id);

                      return (
                        <div
                          key={id}
                          onClick={() => onSelectEntity(entity.id)}
                          className={`p-3 rounded-xl cursor-pointer transition-all flex flex-col justify-between gap-2 border text-left relative overflow-hidden group ${
                            isHighlighted
                              ? 'bg-gradient-to-b from-blue-900/90 to-indigo-950 border-amber-400 shadow-lg shadow-amber-900/20 ring-1 ring-amber-300/60 hover:scale-[1.02]'
                              : 'bg-slate-900/90 hover:bg-slate-800/90 border-slate-700 hover:border-sky-400 shadow-sm hover:scale-[1.01]'
                          }`}
                        >
                          {/* Inner Top Meta */}
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-sky-200 border border-slate-700 truncate max-w-[90px]">
                                {CATEGORIES_META[entity.category]?.title}
                              </span>
                              {isHighlighted && (
                                <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                              )}
                            </div>

                            <h4 className="font-bold text-xs sm:text-sm font-serif-greek text-amber-300 group-hover:text-amber-200">
                              {entity.name}
                            </h4>
                            <p className="text-[10px] text-slate-300 italic font-serif-greek line-clamp-1">
                              {entity.epithet}
                            </p>
                            {entity.archetype && (
                              <div className="mt-1 text-[9px] text-amber-200 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-500/40 line-clamp-1">
                                <strong className="text-amber-400">Αρχέτυπο:</strong> {entity.archetype}
                              </div>
                            )}
                          </div>

                          {/* Parents / Lineage mini tag */}
                          <div className="pt-1.5 border-t border-slate-800 text-[9.5px] text-slate-400 flex flex-col gap-0.5">
                            <div>
                              <strong className="text-slate-500">Γονείς:</strong>{' '}
                              <span className="text-slate-300 truncate inline-block max-w-[130px] align-bottom">
                                {entity.parentsDisplay}
                              </span>
                            </div>
                            <div>
                              <strong className="text-slate-500">Τέκνα:</strong>{' '}
                              <span className="text-amber-200/90 font-medium">
                                {entity.childrenIds.length} απόγονοι
                              </span>
                            </div>
                          </div>

                          {/* Direct Tree Jump button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateToTree(entity.id);
                            }}
                            className="mt-1 w-full py-1 rounded bg-blue-950/80 hover:bg-blue-800 text-sky-200 hover:text-white text-[9px] font-semibold flex items-center justify-center gap-1 border border-blue-800 transition-colors"
                          >
                            <span>Ανάπτυξη στο Δέντρο</span>
                            <ArrowRight className="w-2.5 h-2.5 text-amber-400" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Flow Arrow Divider to next generation */}
                  {gIdx < generationGroups.length - 1 && (
                    <div className="flex items-center justify-center my-1">
                      <div className="flex items-center gap-2 px-3 py-0.5 rounded-full bg-slate-800/80 border border-slate-700 text-[10px] text-amber-400 font-bold">
                        <ArrowDown className="w-3 h-3 text-amber-400 animate-bounce" />
                        <span>Γενεαλογική Διαδοχή & Κάθοδος</span>
                        <ArrowDown className="w-3 h-3 text-amber-400 animate-bounce" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Exhaustive Map Legend (Υπόμνημα Χάρτη) */}
          <div className="mt-4 p-4 rounded-xl bg-slate-950 border-2 border-amber-500/60 flex flex-col gap-3 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <h3 className="font-bold font-serif-greek text-amber-300 text-sm">
                Επίσημο Υπόμνημα & Θεολογικές-Φιλοσοφικές Αντιστοιχίες
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px] text-slate-300">
              {/* Category Color Codes */}
              <div className="flex flex-col gap-1.5 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-amber-300 font-serif-greek mb-1">
                  1. Χρωματικός Κώδικας Κατηγοριών:
                </span>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-600 border border-indigo-400" />
                  <span><strong>Πρωταρχικές Θεότητες</strong> (Χάος, Γαία, Ουρανός)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-600 border border-amber-400" />
                  <span><strong>Τιτάνες</strong> (Κρόνος, Ρέα, Μήτις, Προμηθεύς)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-sky-600 border border-sky-400" />
                  <span><strong>Ολύμπιοι Θεοί</strong> (Ζευς, Ήρα, Αθηνά, Άρτεμις κ.α.)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600 border border-blue-400" />
                  <span><strong>Έλλην & Γραικός</strong> (Γενάρχες του Γένους)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 border border-emerald-400" />
                  <span><strong>Ελληνικά Φύλα</strong> (Αιολείς, Δωριείς, Ίωνες, Αχαιοί)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-yellow-500 border border-yellow-300" />
                  <span><strong>Θεία Σοφία & Λόγος</strong> (Παναγία, Ιησούς, Ιωάννης)</span>
                </div>
              </div>

              {/* Philosophical Concordance */}
              <div className="flex flex-col gap-1.5 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-amber-300 font-serif-greek mb-1">
                  2. Αρχετυπικές Γυναικείες & Ανδρικές Μορφές:
                </span>
                <p className="leading-relaxed">
                  • <strong>Θηλυκή Θεία Αρχή:</strong> Γαία → Ρέα → Μήτις → Ήρα → Άρτεμις (Έφεσος) → <em>Παναγία Μαρία (Η Πλατυτέρα των Ουρανών)</em>.
                </p>
                <p className="leading-relaxed">
                  • <strong>Αρσενική Θεία Αρχή:</strong> Χάος → Ουρανός → Κρόνος → Ζευς → Προμηθεύς → <em>Ιησούς Χριστός (Ο Ενανθρωπήσας Λόγος)</em>.
                </p>
                <p className="leading-relaxed">
                  • <strong>Ιεροσόλυμα:</strong> Σύνδεση με τον Ιερό Σόλυμο (υιό του Διός) και την προγονική ελληνική γενεαλογία.
                </p>
              </div>

              {/* Lexarithmic Mystery */}
              <div className="flex flex-col gap-1.5 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-amber-300 font-serif-greek mb-1">
                  3. Λεξαριθμικό Μυστήριο του Τριπλού Λόγου:
                </span>
                <div className="bg-slate-950 p-2 rounded border border-amber-500/40 font-mono text-[10.5px] text-amber-300">
                  ΛΟΓΟΣ = 30+70+3+70+200 = <strong>373</strong>
                  <br />
                  3 × ΛΟΓΟΣ = 373 + 373 + 373 = <strong>1119</strong>
                  <br />
                  ΙΩΑΝΝΗΣ = 10+800+1+50+50+8+200 = <strong>1119</strong>
                </div>
                <p className="text-[10px] text-sky-200 mt-1 leading-tight">
                  «Γύναι, ἴδε ὁ υἱός σου» (Ιωάν. 19:26) — Η πλήρης πνευματική ταύτιση της Θεοτόκου με τον Τριπλό Λόγο.
                </p>
              </div>
            </div>
          </div>

          {/* REGAL COPYRIGHT SEAL INSIGNIA */}
          <div className="mt-2 pt-4 border-t-2 border-amber-500/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {/* Embossed Golden Greek Seal Badge */}
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 p-0.5 shadow-xl shadow-amber-900/40 ring-2 ring-amber-300 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-blue-950 flex items-center justify-center border border-amber-400/80 text-amber-300">
                  <ShieldCheck className="w-6 h-6 text-amber-400" />
                </div>
              </div>

              <div className="flex flex-col text-left">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-amber-400 font-serif-greek tracking-wider">
                    ΑΥΘΕΝΤΙΚΗ ΣΦΡΑΓΙΣ ΠΝΕΥΜΑΤΙΚΩΝ ΔΙΚΑΙΩΜΑΤΩΝ
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/50 text-[9.5px] font-bold">
                    PROPRIETARY ©
                  </span>
                </div>
                <div className="text-sm sm:text-base font-bold font-serif-greek tracking-widest text-white drop-shadow-sm flex items-center gap-1.5 mt-0.5">
                  <span className="text-amber-300 font-normal text-xs">ΔΗΜΙΟΥΡΓΟΣ & ΑΡΧΙΤΕΚΤΩΝ:</span>
                  <span className="bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-transparent underline decoration-amber-400/60 decoration-2 underline-offset-4">
                    Ι Ω Α Ν Ν Η Σ &nbsp; Β Ε Λ Ο Υ Δ Ο Σ
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right text-[10.5px] text-sky-200/80 font-serif-greek">
              <div>Πανδέκτης Ελληνικής Θεογονίας & Γενεαλογίας</div>
              <div className="text-amber-300/90 font-semibold">«ΕΓΩ ΕΙΜΙ Η ΡΙΖΑ» • All Rights Reserved</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
