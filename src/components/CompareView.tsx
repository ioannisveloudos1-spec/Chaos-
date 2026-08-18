import React, { useState, useMemo } from 'react';
import {
  MYTH_ENTITIES,
  MythEntity,
  CATEGORIES_META
} from '../data/mythologyData';
import {
  GitCompare,
  ArrowRightLeft,
  Sparkles,
  HeartHandshake,
  Scale,
  Search,
  Shuffle,
  ShieldCheck,
  ArrowRight,
  Calculator,
  Compass,
  Network
} from 'lucide-react';

interface CompareViewProps {
  initialEntityAId?: string;
  initialEntityBId?: string;
  onSelectEntity: (id: string) => void;
  onNavigateToTree: (id: string) => void;
  onNavigateToGraph?: (id: string) => void;
}

// Greek Isopsephy table for calculating numerical value of Greek names
const GREEK_GEMATRIA: Record<string, number> = {
  'Α': 1, 'α': 1, 'ά': 1, 'Ά': 1,
  'Β': 2, 'β': 2,
  'Γ': 3, 'γ': 3,
  'Δ': 4, 'δ': 4,
  'Ε': 5, 'ε': 5, 'έ': 5, 'Έ': 5,
  'Ϝ': 6, 'ϛ': 6, 'ς': 200,
  'Ζ': 7, 'ζ': 7,
  'Η': 8, 'η': 8, 'ή': 8, 'Ή': 8,
  'Θ': 9, 'θ': 9,
  'Ι': 10, 'ι': 10, 'ί': 10, 'ϊ': 10, 'ΐ': 10, 'Ί': 10,
  'Κ': 20, 'κ': 20,
  'Λ': 30, 'λ': 30,
  'Μ': 40, 'μ': 40,
  'Ν': 50, 'ν': 50,
  'Ξ': 60, 'ξ': 60,
  'Ο': 70, 'ο': 70, 'ό': 70, 'Ό': 70,
  'Π': 80, 'π': 80,
  'Ϙ': 90, 'Ϟ': 90, 'ϟ': 90,
  'Ρ': 100, 'ρ': 100,
  'Σ': 200, 'σ': 200,
  'Τ': 300, 'τ': 300,
  'Υ': 400, 'υ': 400, 'ύ': 400, 'ϋ': 400, 'ΰ': 400, 'Ύ': 400,
  'Φ': 500, 'φ': 500,
  'Χ': 600, 'χ': 600,
  'Ψ': 700, 'ψ': 700,
  'Ω': 800, 'ω': 800, 'ώ': 800, 'Ώ': 800,
  'Ϡ': 900, 'ϡ': 900
};

function calculateGreekGematria(text: string): { total: number; breakdown: string } {
  let total = 0;
  const parts: string[] = [];
  for (const char of text) {
    const val = GREEK_GEMATRIA[char];
    if (val !== undefined) {
      total += val;
      parts.push(`${char}(${val})`);
    }
  }
  return { total, breakdown: parts.join(' + ') };
}

// Preset archetypal pairings for instant comparison
const COMPARISON_PRESETS = [
  {
    title: 'Ζευς vs Προμηθεύς',
    subtitle: 'Ολύμπια Κυριαρχία vs Ανθρωπόφιλος Νους',
    idA: 'zeus',
    idB: 'prometheus',
    tag: 'Θεογονία'
  },
  {
    title: 'Έλλην vs Γραικός',
    subtitle: 'Οι Δύο Μεγάλοι Γενάρχες του Γένους',
    idA: 'hellen',
    idB: 'graecus',
    tag: 'Γενάρχες'
  },
  {
    title: 'Αίας vs Αχιλλεύς',
    subtitle: 'Οι Δύο Μέγιστοι Ήρωες των Αχαιών (Αιακίδες)',
    idA: 'ajax',
    idB: 'achilles',
    tag: 'Αιακίδες & Ήρωες'
  },
  {
    title: 'Τελαμών vs Πηλεύς',
    subtitle: 'Οι Δύο Αδελφοί Αιακίδες (Σαλαμίνα & Φθία)',
    idA: 'telamon',
    idB: 'peleus',
    tag: 'Ηρωικές Δυναστείες'
  },
  {
    title: 'Άρτεμις (Έφεσος) vs Παναγία Μαρία',
    subtitle: 'Η Αρχετυπική Θηλυκή Θεία Αρχή στην Έφεσο',
    idA: 'artemis',
    idB: 'theotokos_maria',
    tag: 'Θεία Σοφία'
  },
  {
    title: 'Κρόνος vs Ζευς',
    subtitle: 'Πατήρ και Υιός / Κοσμική Διαδοχή Εξουσίας',
    idA: 'cronus',
    idB: 'zeus',
    tag: 'Κοσμογονία'
  },
  {
    title: 'Ίων vs Δώρος',
    subtitle: 'Ιωνικό vs Δωρικό Ελληνικό Φύλο',
    idA: 'ion',
    idB: 'dorus',
    tag: 'Ελληνικά Φύλα'
  },
  {
    title: 'Χάος vs Ιησούς (Λόγος)',
    subtitle: 'Η Κοσμική Αρχή και η Πλήρωση του Τριπλού Λόγου',
    idA: 'chaos',
    idB: 'jesus_logos',
    tag: 'Αρχή & Πλήρωμα'
  }
];

export const CompareView: React.FC<CompareViewProps> = ({
  initialEntityAId = 'hellen',
  initialEntityBId = 'graecus',
  onSelectEntity,
  onNavigateToTree,
  onNavigateToGraph
}) => {
  const [selectedAId, setSelectedAId] = useState<string>(initialEntityAId);
  const [selectedBId, setSelectedBId] = useState<string>(initialEntityBId);
  const [searchA, setSearchA] = useState<string>('');
  const [searchB, setSearchB] = useState<string>('');
  const [isDropdownAOpen, setIsDropdownAOpen] = useState<boolean>(false);
  const [isDropdownBOpen, setIsDropdownBOpen] = useState<boolean>(false);

  const entityA = useMemo(() => {
    return MYTH_ENTITIES.find(e => e.id === selectedAId) || MYTH_ENTITIES[0];
  }, [selectedAId]);

  const entityB = useMemo(() => {
    return MYTH_ENTITIES.find(e => e.id === selectedBId) || MYTH_ENTITIES[1];
  }, [selectedBId]);

  // Swap entities
  const handleSwap = () => {
    const temp = selectedAId;
    setSelectedAId(selectedBId);
    setSelectedBId(temp);
  };

  // Random pair selection
  const handleRandomPair = () => {
    const len = MYTH_ENTITIES.length;
    const idxA = Math.floor(Math.random() * len);
    let idxB = Math.floor(Math.random() * len);
    if (idxB === idxA) idxB = (idxA + 1) % len;
    setSelectedAId(MYTH_ENTITIES[idxA].id);
    setSelectedBId(MYTH_ENTITIES[idxB].id);
  };

  // Common Ancestors algorithm (BFS from parents upwards)
  const commonAncestors = useMemo<{
    common: MythEntity[];
    aIsAncestorOfB: boolean;
    bIsAncestorOfA: boolean;
  }>(() => {
    if (!entityA || !entityB || entityA.id === entityB.id) {
      return { common: [], aIsAncestorOfB: false, bIsAncestorOfA: false };
    }

    const getAncestors = (startId: string): Set<string> => {
      const ancestors = new Set<string>();
      const queue = [startId];
      while (queue.length > 0) {
        const currId = queue.shift()!;
        const curr = MYTH_ENTITIES.find(e => e.id === currId);
        if (curr && curr.parentIds) {
          for (const pid of curr.parentIds) {
            if (!ancestors.has(pid)) {
              ancestors.add(pid);
              queue.push(pid);
            }
          }
        }
      }
      return ancestors;
    };

    const ancestorsA = getAncestors(entityA.id);
    const ancestorsB = getAncestors(entityB.id);

    // Intersection
    const common: MythEntity[] = [];
    ancestorsA.forEach(id => {
      if (ancestorsB.has(id)) {
        const found = MYTH_ENTITIES.find(e => e.id === id);
        if (found) common.push(found);
      }
    });

    // Check if one is direct ancestor of another
    const aIsAncestorOfB = ancestorsB.has(entityA.id);
    const bIsAncestorOfA = ancestorsA.has(entityB.id);

    return {
      common,
      aIsAncestorOfB,
      bIsAncestorOfA
    };
  }, [entityA, entityB]);

  // Shared direct parents
  const sharedParents = useMemo(() => {
    if (!entityA || !entityB) return [];
    return entityA.parentIds.filter(pId => entityB.parentIds.includes(pId)).map(pId => {
      return MYTH_ENTITIES.find(e => e.id === pId);
    }).filter(Boolean) as MythEntity[];
  }, [entityA, entityB]);

  // Shared attributes
  const sharedAttributes = useMemo(() => {
    if (!entityA || !entityB) return [];
    return entityA.keyAttributes.filter(attr =>
      entityB.keyAttributes.some(bAttr => bAttr.toLowerCase().trim() === attr.toLowerCase().trim())
    );
  }, [entityA, entityB]);

  // Gematria / Isopsephy calculation
  const gematriaA = useMemo(() => calculateGreekGematria(entityA.name), [entityA]);
  const gematriaB = useMemo(() => calculateGreekGematria(entityB.name), [entityB]);

  // Filtered dropdown lists
  const filteredListA = useMemo(() => {
    if (!searchA.trim()) return MYTH_ENTITIES;
    const q = searchA.toLowerCase().trim();
    return MYTH_ENTITIES.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.epithet.toLowerCase().includes(q) ||
      CATEGORIES_META[e.category]?.title.toLowerCase().includes(q)
    );
  }, [searchA]);

  const filteredListB = useMemo(() => {
    if (!searchB.trim()) return MYTH_ENTITIES;
    const q = searchB.toLowerCase().trim();
    return MYTH_ENTITIES.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.epithet.toLowerCase().includes(q) ||
      CATEGORIES_META[e.category]?.title.toLowerCase().includes(q)
    );
  }, [searchB]);

  return (
    <div className="flex flex-col gap-5 bg-white border-2 border-slate-200/90 rounded-2xl p-3 sm:p-6 shadow-md">
      {/* Top Comparison Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-blue-900 to-indigo-950 text-amber-300 shadow-md">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-serif-greek text-blue-950 flex items-center gap-2">
                Συγκριτική Προβολή & Γενεαλογική Αντιπαραβολή
              </h2>
              <p className="text-xs text-slate-600">
                Επιλέξτε δύο θεότητες ή γενάρχες για άμεση σύγκριση καταγωγής, γενεών, κοινών προγόνων & λεξαρίθμων.
              </p>
            </div>
          </div>
        </div>

        {/* Global Controls: Swap & Randomize */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleSwap}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-blue-950 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
            title="Αντιστροφή θέσεων (A ↔ B)"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-600" />
            <span>Εναλλαγή</span>
          </button>

          <button
            onClick={handleRandomPair}
            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
            title="Τυχαίο Ζεύγος Σύγκρισης"
          >
            <Shuffle className="w-3.5 h-3.5 text-amber-600" />
            <span>Τυχαίο Ζεύγος</span>
          </button>
        </div>
      </div>

      {/* Preset Archetypal Comparison Chips */}
      <div className="flex flex-col gap-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <span className="text-[11px] font-bold text-blue-950 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Προτεινόμενα Αρχετυπικά Ζεύγη για Άμεση Σύγκριση:</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {COMPARISON_PRESETS.map((preset, idx) => {
            const isCurrent =
              (selectedAId === preset.idA && selectedBId === preset.idB) ||
              (selectedAId === preset.idB && selectedBId === preset.idA);
            return (
              <button
                key={idx}
                onClick={() => {
                  setSelectedAId(preset.idA);
                  setSelectedBId(preset.idB);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                  isCurrent
                    ? 'bg-blue-900 text-white border-blue-950 shadow-sm ring-1 ring-amber-400'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50 hover:border-blue-400'
                }`}
              >
                <span className="font-serif-greek font-bold">{preset.title}</span>
                <span className="text-[10px] opacity-75 hidden sm:inline">({preset.tag})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dual Selector Bar (Side by Side Selectors) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Selector A */}
        <div className="relative">
          <label className="block text-xs font-bold text-blue-950 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1 text-blue-900">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-700 inline-block" />
              Οντότητα A (Αριστερά):
            </span>
            <span className="text-[10px] font-normal text-slate-500">
              {CATEGORIES_META[entityA.category]?.title}
            </span>
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownAOpen(prev => !prev)}
              className="w-full bg-white border-2 border-blue-600/60 hover:border-blue-700 rounded-xl px-3.5 py-2.5 text-left flex items-center justify-between shadow-sm"
            >
              <div>
                <div className="font-bold font-serif-greek text-blue-950 text-sm">
                  {entityA.name}
                </div>
                <div className="text-[11px] text-amber-800 italic truncate max-w-[240px]">
                  {entityA.epithet}
                </div>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-900 font-bold">
                Γενιά {entityA.generationLevel}
              </span>
            </button>

            {/* Dropdown A Menu */}
            {isDropdownAOpen && (
              <div className="absolute z-30 left-0 right-0 mt-1 bg-white border-2 border-slate-300 rounded-xl shadow-2xl p-2 max-h-72 flex flex-col gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Αναζήτηση οντότητας..."
                    value={searchA}
                    onChange={e => setSearchA(e.target.value)}
                    className="w-full text-xs pl-7 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                    autoFocus
                  />
                </div>
                <div className="overflow-y-auto flex flex-col gap-1 pr-1">
                  {filteredListA.map(e => (
                    <button
                      key={e.id}
                      onClick={() => {
                        setSelectedAId(e.id);
                        setIsDropdownAOpen(false);
                        setSearchA('');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between transition-colors ${
                        e.id === selectedAId
                          ? 'bg-blue-900 text-white font-bold'
                          : 'hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="truncate">
                        <span className="font-serif-greek">{e.name}</span>
                        <span className="text-[10px] opacity-70 ml-1.5 italic">({e.epithet})</span>
                      </div>
                      <span className="text-[10px] opacity-80 shrink-0">Γ#{e.generationLevel}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Selector B */}
        <div className="relative">
          <label className="block text-xs font-bold text-blue-950 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1 text-amber-700">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" />
              Οντότητα B (Δεξιά):
            </span>
            <span className="text-[10px] font-normal text-slate-500">
              {CATEGORIES_META[entityB.category]?.title}
            </span>
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownBOpen(prev => !prev)}
              className="w-full bg-white border-2 border-amber-600/60 hover:border-amber-700 rounded-xl px-3.5 py-2.5 text-left flex items-center justify-between shadow-sm"
            >
              <div>
                <div className="font-bold font-serif-greek text-blue-950 text-sm">
                  {entityB.name}
                </div>
                <div className="text-[11px] text-amber-800 italic truncate max-w-[240px]">
                  {entityB.epithet}
                </div>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                Γενιά {entityB.generationLevel}
              </span>
            </button>

            {/* Dropdown B Menu */}
            {isDropdownBOpen && (
              <div className="absolute z-30 left-0 right-0 mt-1 bg-white border-2 border-slate-300 rounded-xl shadow-2xl p-2 max-h-72 flex flex-col gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Αναζήτηση οντότητας..."
                    value={searchB}
                    onChange={e => setSearchB(e.target.value)}
                    className="w-full text-xs pl-7 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-700"
                    autoFocus
                  />
                </div>
                <div className="overflow-y-auto flex flex-col gap-1 pr-1">
                  {filteredListB.map(e => (
                    <button
                      key={e.id}
                      onClick={() => {
                        setSelectedBId(e.id);
                        setIsDropdownBOpen(false);
                        setSearchB('');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between transition-colors ${
                        e.id === selectedBId
                          ? 'bg-amber-800 text-white font-bold'
                          : 'hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="truncate">
                        <span className="font-serif-greek">{e.name}</span>
                        <span className="text-[10px] opacity-70 ml-1.5 italic">({e.epithet})</span>
                      </div>
                      <span className="text-[10px] opacity-80 shrink-0">Γ#{e.generationLevel}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lineage & Ancestry Synthesis Banner (Common Ancestor / Connection Analysis) */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white border-2 border-amber-500/70 shadow-lg flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 border-b border-slate-700/80 pb-2">
          <span className="font-bold font-serif-greek text-amber-300 text-xs sm:text-sm flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-amber-400" />
            Γενεαλογική Συσχέτιση & Κοινή Καταγωγή ({entityA.name} ↔ {entityB.name})
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-blue-900 text-sky-200 border border-blue-700 font-medium">
            Χάσμα Γενεών: ΔG = {Math.abs(entityA.generationLevel - entityB.generationLevel)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {/* Direct Relationship Status */}
          <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 flex flex-col gap-1">
            <span className="text-slate-400 font-medium text-[11px]">Άμεση Σχέση:</span>
            <span className="font-semibold text-amber-200">
              {entityA.id === entityB.id ? (
                'Ίδια οντότητα'
              ) : commonAncestors.aIsAncestorOfB ? (
                `Ο/Η ${entityA.name} είναι άμεσος πρόγονος του/της ${entityB.name}`
              ) : commonAncestors.bIsAncestorOfA ? (
                `Ο/Η ${entityB.name} είναι άμεσος πρόγονος του/της ${entityA.name}`
              ) : sharedParents.length > 0 ? (
                `Αδέλφια / Ομοπάτριοι/Ομομήτριοι (Κοινοί Γονείς: ${sharedParents.map(p => p.name).join(', ')})`
              ) : (
                'Παράλληλοι γενεαλογικοί κλάδοι'
              )}
            </span>
          </div>

          {/* Common Ancestors List */}
          <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 flex flex-col gap-1">
            <span className="text-slate-400 font-medium text-[11px]">
              Κοινοί Ανώτεροι Πρόγονοι ({commonAncestors.common.length}):
            </span>
            <div className="flex flex-wrap gap-1">
              {commonAncestors.common.length > 0 ? (
                commonAncestors.common.slice(0, 4).map(anc => (
                  <button
                    key={anc.id}
                    onClick={() => onSelectEntity(anc.id)}
                    className="px-1.5 py-0.5 rounded bg-blue-950 text-sky-200 border border-blue-800 hover:border-amber-400 text-[10.5px]"
                  >
                    {anc.name}
                  </button>
                ))
              ) : (
                <span className="text-slate-500 italic text-[11px]">Χάος / Πρωταρχικό επίπεδο</span>
              )}
              {commonAncestors.common.length > 4 && (
                <span className="text-[10px] text-slate-400 self-center">
                  +{commonAncestors.common.length - 4} ακόμη
                </span>
              )}
            </div>
          </div>

          {/* Shared Attributes / Archetypes */}
          <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 flex flex-col gap-1">
            <span className="text-slate-400 font-medium text-[11px]">
              Κοινές Ιδιότητες & Σύμβολα ({sharedAttributes.length}):
            </span>
            <div className="flex flex-wrap gap-1">
              {sharedAttributes.length > 0 ? (
                sharedAttributes.map((attr, idx) => (
                  <span
                    key={idx}
                    className="px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-200 border border-amber-700/60 text-[10.5px]"
                  >
                    {attr}
                  </span>
                ))
              ) : (
                <span className="text-slate-500 italic text-[11px]">Διακριτές θεματικές ιδιότητες</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Side-by-Side Comparison Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card Entity A */}
        <div className="flex flex-col gap-4 p-4 rounded-2xl bg-slate-50 border-2 border-blue-200/90 shadow-sm">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-200 pb-3">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-900 text-white uppercase tracking-wider">
                  {CATEGORIES_META[entityA.category]?.title}
                </span>
                <span className="text-xs text-blue-900 font-semibold">
                  Γενεά #{entityA.generationLevel}
                </span>
              </div>
              <h3 className="text-xl font-bold font-serif-greek text-blue-950">
                {entityA.name}
              </h3>
              <p className="text-xs text-amber-800 font-serif-greek font-medium italic">
                {entityA.epithet}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <button
                onClick={() => onNavigateToTree(entityA.id)}
                className="px-2.5 py-1 rounded bg-blue-900 hover:bg-blue-800 text-white text-[10px] font-semibold flex items-center gap-1 transition-colors"
                title="Πλοήγηση στο Δέντρο"
              >
                <span>Δέντρο</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              {onNavigateToGraph && (
                <button
                  onClick={() => onNavigateToGraph(entityA.id)}
                  className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-blue-950 text-[10px] font-semibold flex items-center gap-1 transition-colors"
                  title="Πλοήγηση στο Διάγραμμα D3"
                >
                  <Network className="w-3 h-3 text-blue-700" />
                  <span>D3</span>
                </button>
              )}
            </div>
          </div>

          {/* Role Subtitle */}
          <p className="text-xs text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200 leading-relaxed font-medium">
            {entityA.subtitle}
          </p>

          {/* Lineage Details */}
          <div className="flex flex-col gap-2 text-xs bg-white p-3 rounded-xl border border-slate-200">
            <h4 className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center gap-1">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-600" />
              Γενεαλογική Ταυτότητα:
            </h4>

            <div>
              <strong className="text-slate-500">Γονείς:</strong>{' '}
              <span className="text-slate-900 font-medium">{entityA.parentsDisplay}</span>
            </div>

            <div>
              <strong className="text-slate-500">Σύζυγος / Σύντροφος:</strong>{' '}
              <span className="text-slate-900 font-medium">{entityA.consortDisplay}</span>
            </div>

            <div>
              <strong className="text-slate-500">Τέκνα & Απόγονοι:</strong>{' '}
              <span className="text-slate-900 font-medium">{entityA.childrenDisplay}</span>
            </div>
          </div>

          {/* Archetype & Key Attributes */}
          <div className="flex flex-col gap-2 text-xs bg-white p-3 rounded-xl border border-slate-200">
            <h4 className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              Αρχέτυπο & Ιδιότητες:
            </h4>

            <p className="text-[11.5px] text-slate-700">
              <strong className="text-slate-500">Αρχέτυπο:</strong> {entityA.archetype}
            </p>

            <div className="flex flex-wrap gap-1 mt-1">
              {entityA.keyAttributes.map((attr, idx) => {
                const isShared = sharedAttributes.includes(attr);
                return (
                  <span
                    key={idx}
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium border ${
                      isShared
                        ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {attr} {isShared && '★'}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Greek Gematria & Isopsephy */}
          <div className="flex flex-col gap-1.5 text-xs bg-blue-950 text-white p-3 rounded-xl border border-blue-800">
            <div className="flex items-center justify-between">
              <span className="font-bold font-serif-greek text-amber-300 flex items-center gap-1">
                <Calculator className="w-3.5 h-3.5 text-amber-400" />
                Λεξάριθμος (Ισοψηφία):
              </span>
              <span className="text-sm font-bold font-mono text-yellow-300">
                {gematriaA.total}
              </span>
            </div>
            <div className="font-mono text-[10px] text-sky-200/90 truncate">
              {gematriaA.breakdown} = <strong>{gematriaA.total}</strong>
            </div>
          </div>

          {/* Ancient Source Quote */}
          {entityA.ancientQuotes.length > 0 && (
            <div className="flex flex-col gap-1.5 text-xs bg-white p-3 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between text-slate-500 text-[10.5px] border-b border-slate-100 pb-1 font-bold">
                <span>{entityA.ancientQuotes[0].author} — {entityA.ancientQuotes[0].work}</span>
              </div>
              <p className="text-[11px] font-serif-greek text-blue-950 italic bg-sky-50/70 p-2 rounded border border-sky-100">
                «{entityA.ancientQuotes[0].ancientGreekText}»
              </p>
            </div>
          )}
        </div>

        {/* Card Entity B */}
        <div className="flex flex-col gap-4 p-4 rounded-2xl bg-amber-50/50 border-2 border-amber-200/90 shadow-sm">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-amber-200 pb-3">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-800 text-white uppercase tracking-wider">
                  {CATEGORIES_META[entityB.category]?.title}
                </span>
                <span className="text-xs text-amber-900 font-semibold">
                  Γενεά #{entityB.generationLevel}
                </span>
              </div>
              <h3 className="text-xl font-bold font-serif-greek text-blue-950">
                {entityB.name}
              </h3>
              <p className="text-xs text-amber-800 font-serif-greek font-medium italic">
                {entityB.epithet}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <button
                onClick={() => onNavigateToTree(entityB.id)}
                className="px-2.5 py-1 rounded bg-amber-800 hover:bg-amber-700 text-white text-[10px] font-semibold flex items-center gap-1 transition-colors"
                title="Πλοήγηση στο Δέντρο"
              >
                <span>Δέντρο</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              {onNavigateToGraph && (
                <button
                  onClick={() => onNavigateToGraph(entityB.id)}
                  className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-blue-950 text-[10px] font-semibold flex items-center gap-1 transition-colors"
                  title="Πλοήγηση στο Διάγραμμα D3"
                >
                  <Network className="w-3 h-3 text-amber-800" />
                  <span>D3</span>
                </button>
              )}
            </div>
          </div>

          {/* Role Subtitle */}
          <p className="text-xs text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200 leading-relaxed font-medium">
            {entityB.subtitle}
          </p>

          {/* Lineage Details */}
          <div className="flex flex-col gap-2 text-xs bg-white p-3 rounded-xl border border-slate-200">
            <h4 className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center gap-1">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-600" />
              Γενεαλογική Ταυτότητα:
            </h4>

            <div>
              <strong className="text-slate-500">Γονείς:</strong>{' '}
              <span className="text-slate-900 font-medium">{entityB.parentsDisplay}</span>
            </div>

            <div>
              <strong className="text-slate-500">Σύζυγος / Σύντροφος:</strong>{' '}
              <span className="text-slate-900 font-medium">{entityB.consortDisplay}</span>
            </div>

            <div>
              <strong className="text-slate-500">Τέκνα & Απόγονοι:</strong>{' '}
              <span className="text-slate-900 font-medium">{entityB.childrenDisplay}</span>
            </div>
          </div>

          {/* Archetype & Key Attributes */}
          <div className="flex flex-col gap-2 text-xs bg-white p-3 rounded-xl border border-slate-200">
            <h4 className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              Αρχέτυπο & Ιδιότητες:
            </h4>

            <p className="text-[11.5px] text-slate-700">
              <strong className="text-slate-500">Αρχέτυπο:</strong> {entityB.archetype}
            </p>

            <div className="flex flex-wrap gap-1 mt-1">
              {entityB.keyAttributes.map((attr, idx) => {
                const isShared = sharedAttributes.includes(attr);
                return (
                  <span
                    key={idx}
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium border ${
                      isShared
                        ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {attr} {isShared && '★'}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Greek Gematria & Isopsephy */}
          <div className="flex flex-col gap-1.5 text-xs bg-blue-950 text-white p-3 rounded-xl border border-blue-800">
            <div className="flex items-center justify-between">
              <span className="font-bold font-serif-greek text-amber-300 flex items-center gap-1">
                <Calculator className="w-3.5 h-3.5 text-amber-400" />
                Λεξάριθμος (Ισοψηφία):
              </span>
              <span className="text-sm font-bold font-mono text-yellow-300">
                {gematriaB.total}
              </span>
            </div>
            <div className="font-mono text-[10px] text-sky-200/90 truncate">
              {gematriaB.breakdown} = <strong>{gematriaB.total}</strong>
            </div>
          </div>

          {/* Ancient Source Quote */}
          {entityB.ancientQuotes.length > 0 && (
            <div className="flex flex-col gap-1.5 text-xs bg-white p-3 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between text-slate-500 text-[10.5px] border-b border-slate-100 pb-1 font-bold">
                <span>{entityB.ancientQuotes[0].author} — {entityB.ancientQuotes[0].work}</span>
              </div>
              <p className="text-[11px] font-serif-greek text-blue-950 italic bg-sky-50/70 p-2 rounded border border-sky-100">
                «{entityB.ancientQuotes[0].ancientGreekText}»
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Copyright Seal Footer */}
      <div className="mt-2 pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          <span className="font-serif-greek font-bold text-blue-950">
            Συγκριτικός Πίνακας • Δημιουργός: ΙΩΑΝΝΗΣ ΒΕΛΟΥΔΟΣ
          </span>
        </div>
        <span className="text-slate-500 text-[11px]">
          «ΕΓΩ ΕΙΜΙ Η ΡΙΖΑ» — Όλα τα δικαιώματα προστατεύονται ©
        </span>
      </div>
    </div>
  );
};
