import React, { useState, useMemo } from 'react';
import {
  MYTH_ENTITIES,
  GREEK_TRIBES,
  CATEGORIES_META,
  MythEntity,
  MythCategory
} from './data/mythologyData';
import { LexarithmView } from './components/LexarithmView';
import { GenealogyGraphView } from './components/GenealogyGraphView';
import { StaticGenealogyMap } from './components/StaticGenealogyMap';
import { CompareView } from './components/CompareView';
import {
  Search,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Users,
  Scroll,
  X,
  BookOpen,
  Compass,
  Layers,
  ArrowRight,
  HeartHandshake,
  Baby,
  Crown,
  Quote,
  KeyRound,
  Folder,
  FolderOpen,
  GitBranch,
  Network,
  Map as MapIcon,
  ShieldCheck,
  GitCompare
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'tree' | 'graph' | 'static-map' | 'compare' | 'explorer' | 'tribes' | 'sources' | 'lexarithms'>('tree');
  const [compareEntityAId, setCompareEntityAId] = useState<string>('hellen');
  const [compareEntityBId, setCompareEntityBId] = useState<string>('graecus');

  const openCompare = (idA: string, idB?: string) => {
    setCompareEntityAId(idA);
    if (idB) {
      setCompareEntityBId(idB);
    }
    setActiveTab('compare');
  };

  const [treeViewMode, setTreeViewMode] = useState<'genealogy' | 'folders'>('genealogy');
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    PRIMORDIAL: true,
    TITANS: true,
    OLYMPIANS: true,
    PROMETHEAN: true,
    HELLEN_GRAECUS: true,
    TRIBES: true,
    HEROES: true,
    SACRED_WISDOM: true
  });
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>('chaos');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    chaos: true
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MythCategory | 'ALL'>('ALL');

  // Map of entities for fast lookup
  const entityMap = useMemo(() => {
    const map = new Map<string, MythEntity>();
    MYTH_ENTITIES.forEach(e => map.set(e.id, e));
    return map;
  }, []);

  const selectedEntity = useMemo(() => {
    if (!selectedEntityId) return null;
    return entityMap.get(selectedEntityId) || null;
  }, [selectedEntityId, entityMap]);

  // Filtered entities for search
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return MYTH_ENTITIES.filter(
      e =>
        e.name.toLowerCase().includes(q) ||
        e.epithet.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.keyAttributes.some(k => k.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const toggleExpand = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedNodes(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Helper to find all ancestor entity IDs recursively
  const getAncestorIds = (id: string): string[] => {
    const ancestors: string[] = [];
    const queue = [id];
    const visited = new Set<string>();
    while (queue.length > 0) {
      const curId = queue.shift()!;
      if (visited.has(curId)) continue;
      visited.add(curId);
      const entity = entityMap.get(curId);
      if (entity) {
        for (const pId of entity.parentIds) {
          ancestors.push(pId);
          queue.push(pId);
        }
      }
    }
    return ancestors;
  };

  const selectAndOpen = (id: string, shouldScroll = true) => {
    setSelectedEntityId(id);
    const ancestors = getAncestorIds(id);
    setExpandedNodes(prev => {
      const next = { ...prev, [id]: true };
      for (const aId of ancestors) {
        next[aId] = true;
      }
      return next;
    });

    if (shouldScroll) {
      setTimeout(() => {
        const el = document.getElementById('inspector-panel');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    }
  };

  const handleNodeClick = (id: string) => {
    selectAndOpen(id, false);
    // Toggle expand when clicking anywhere on the item if it has children
    setExpandedNodes(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Build root hierarchy (Chaos is the sole universal origin of the entire tree)
  const rootEntities = useMemo(() => {
    const chaos = MYTH_ENTITIES.find(e => e.id === 'chaos');
    return chaos ? [chaos] : [MYTH_ENTITIES[0]];
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 greek-pattern text-slate-900 flex flex-col">
      {/* Top Header - Deep Aegean Blue with Olympian Gold Trims */}
      <header className="border-b-2 border-amber-500/70 bg-gradient-to-r from-blue-950 via-slate-950 to-blue-950 text-white sticky top-0 z-40 px-4 py-3 sm:px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-300 flex items-center justify-center text-blue-950 font-bold shadow-md shadow-amber-900/30 shrink-0 ring-1 ring-amber-200">
              <Crown className="w-5 h-5 text-blue-950" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base md:text-lg font-bold font-serif-greek tracking-wider text-amber-300 truncate drop-shadow-sm">
                «ΕΓΩ ΕΙΜΙ Η ΡΙΖΑ»
              </h1>
              <p className="text-[10px] sm:text-xs text-sky-200/90 truncate">
                Γενεαλογικό Δέντρο Ελλήνων, Γραικών & Θεών • Από το Χάος στους Ήρωες
              </p>
            </div>
          </div>

          {/* Navigation Tabs - Horizontal touch scroll */}
          <div className="flex items-center gap-1 p-1 bg-blue-900/70 border border-blue-800/80 rounded-xl text-xs font-medium overflow-x-auto scrollbar-none w-full md:w-auto shrink-0 shadow-inner">
            <button
              id="tab-tree"
              onClick={() => setActiveTab('tree')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shrink-0 whitespace-nowrap text-xs ${
                activeTab === 'tree'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold shadow-md ring-1 ring-amber-300'
                  : 'text-sky-100 hover:text-white hover:bg-blue-800/60'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Δέντρο</span>
            </button>
            <button
              id="tab-graph"
              onClick={() => setActiveTab('graph')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shrink-0 whitespace-nowrap text-xs ${
                activeTab === 'graph'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold shadow-md ring-1 ring-amber-300'
                  : 'text-sky-100 hover:text-white hover:bg-blue-800/60'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Διάγραμμα D3</span>
            </button>
            <button
              id="tab-static-map"
              onClick={() => setActiveTab('static-map')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shrink-0 whitespace-nowrap text-xs ${
                activeTab === 'static-map'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold shadow-md ring-1 ring-amber-300'
                  : 'text-sky-100 hover:text-white hover:bg-blue-800/60'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Σταθερός Χάρτης & Υπόμνημα</span>
            </button>
            <button
              id="tab-compare"
              onClick={() => setActiveTab('compare')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shrink-0 whitespace-nowrap text-xs ${
                activeTab === 'compare'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold shadow-md ring-1 ring-amber-300'
                  : 'text-sky-100 hover:text-white hover:bg-blue-800/60'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Σύγκριση (2 Οντότητες)</span>
            </button>
            <button
              id="tab-explorer"
              onClick={() => setActiveTab('explorer')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shrink-0 whitespace-nowrap text-xs ${
                activeTab === 'explorer'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold shadow-md ring-1 ring-amber-300'
                  : 'text-sky-100 hover:text-white hover:bg-blue-800/60'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Πρόσωπα</span>
            </button>
            <button
              id="tab-tribes"
              onClick={() => setActiveTab('tribes')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shrink-0 whitespace-nowrap text-xs ${
                activeTab === 'tribes'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold shadow-md ring-1 ring-amber-300'
                  : 'text-sky-100 hover:text-white hover:bg-blue-800/60'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Φύλα</span>
            </button>
            <button
              id="tab-sources"
              onClick={() => setActiveTab('sources')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shrink-0 whitespace-nowrap text-xs ${
                activeTab === 'sources'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold shadow-md ring-1 ring-amber-300'
                  : 'text-sky-100 hover:text-white hover:bg-blue-800/60'
              }`}
            >
              <Scroll className="w-3.5 h-3.5" />
              <span>Πηγές</span>
            </button>
            <button
              id="tab-lexarithms"
              onClick={() => setActiveTab('lexarithms')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all shrink-0 whitespace-nowrap text-xs ${
                activeTab === 'lexarithms'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-blue-950 font-bold shadow-md ring-1 ring-amber-300'
                  : 'text-sky-100 hover:text-white hover:bg-blue-800/60'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Λεξάριθμοι & Αποκάλυψη</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Center View Area */}
        <div className={`${activeTab === 'lexarithms' || activeTab === 'graph' || activeTab === 'static-map' || activeTab === 'compare' ? 'lg:col-span-12' : 'lg:col-span-7'} flex flex-col gap-4`}>
          {/* Search Bar & Selected Quick Find Tags */}
          {activeTab !== 'lexarithms' && activeTab !== 'graph' && activeTab !== 'static-map' && activeTab !== 'compare' && (
            <div className="flex flex-col gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-blue-950/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="search-input"
                  type="text"
                  placeholder="Αναζήτηση θεού, ήρωα, γενάρχη (π.χ. Παναγία, Ιησούς, Έλλην, Γραικός, Ίων, Ζευς)..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white border-2 border-slate-200/90 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100 shadow-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Selected Quick Find Tag Chips in requested sequence: Zeus first ... Panagia & Jesus last */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-amber-800 font-bold mr-1">Γρήγορη Εύρεση:</span>
                {[
                  { label: 'Ζευς / Δίας (Πατήρ)', id: 'zeus' },
                  { label: 'Έλλην (Γενάρχης)', id: 'hellen' },
                  { label: 'Γραικός (Αδελφός/Υιός)', id: 'graecus' },
                  { label: 'Ίων (Ίωνες)', id: 'ion' },
                  { label: 'Παναγία Μαρία (Έφεσος)', id: 'theotokos_maria' },
                  { label: 'Ιησούς Χριστός (Ο Λόγος)', id: 'jesus_logos' }
                ].map(chip => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSearchQuery('');
                      if (activeTab === 'sources' || activeTab === 'tribes') {
                        setActiveTab('tree');
                      }
                      selectAndOpen(chip.id, true);
                    }}
                    className="cursor-pointer active:scale-95 px-2.5 py-1 rounded-full bg-white hover:bg-sky-50 text-blue-950 border border-slate-200 hover:border-amber-500 transition-all font-medium text-[11px] shadow-sm"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* If Search is active */}
          {searchQuery.trim() ? (
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shadow-md">
              <h2 className="text-sm font-semibold text-blue-950 flex items-center justify-between">
                <span>Αποτελέσματα Αναζήτησης ({searchResults.length})</span>
                <span className="text-xs text-slate-500">Κάντε κλικ για λεπτομέρειες & υποφακέλους</span>
              </h2>
              {searchResults.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">Δεν βρέθηκε κανένα πρόσωπο.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[650px] overflow-y-auto pr-1">
                  {searchResults.map(entity => (
                    <EntityCard
                      key={entity.id}
                      entity={entity}
                      isSelected={selectedEntityId === entity.id}
                      onClick={() => selectAndOpen(entity.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* TREE FOLDERS VIEW */}
              {activeTab === 'tree' && (
                <div className="bg-white border-2 border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-md">
                  {/* Top Bar: View Mode Switcher & Expand/Collapse Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
                    <div>
                      <h2 className="text-base font-bold font-serif-greek text-blue-950 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-amber-600" />
                        Διαδραστικό Δέντρο & Θεματικοί Φάκελοι
                      </h2>
                      <p className="text-xs text-slate-600">
                        {treeViewMode === 'genealogy'
                          ? 'Ενιαίο κοσμογονικό δέντρο: Μόνο το ΧΑΟΣ ως ρίζα, με ιεραρχική διακλάδωση όλων των απογόνων.'
                          : 'Οργάνωση ανά 8 Θεματικούς Φακέλους: Πρωταρχικοί, Τιτάνες, Ολύμπιοι, Προμηθείς, Έλλην, Φύλα, Ήρωες, Ιερές Μορφές.'}
                      </p>
                    </div>

                    {/* View Mode Toggle Switch */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button
                          onClick={() => setTreeViewMode('genealogy')}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                            treeViewMode === 'genealogy'
                              ? 'bg-blue-900 text-white shadow-sm'
                              : 'text-slate-700 hover:text-blue-900'
                          }`}
                        >
                          <GitBranch className="w-3.5 h-3.5" />
                          Γενεαλογική Ρίζα
                        </button>
                        <button
                          onClick={() => setTreeViewMode('folders')}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                            treeViewMode === 'folders'
                              ? 'bg-blue-900 text-white shadow-sm'
                              : 'text-slate-700 hover:text-blue-900'
                          }`}
                        >
                          <Folder className="w-3.5 h-3.5" />
                          8 Φάκελοι
                        </button>
                      </div>

                      {treeViewMode === 'genealogy' && (
                        <div className="flex gap-1 text-xs">
                          <button
                            onClick={() => {
                              const all: Record<string, boolean> = {};
                              MYTH_ENTITIES.forEach(e => (all[e.id] = true));
                              setExpandedNodes(all);
                            }}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium border border-slate-200"
                          >
                            Άνοιγμα Όλων
                          </button>
                          <button
                            onClick={() => setExpandedNodes({ chaos: true, gaia: true, uranus: true })}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium border border-slate-200"
                          >
                            Σύμπτυξη
                          </button>
                        </div>
                      )}

                      {treeViewMode === 'folders' && (
                        <div className="flex gap-1 text-xs">
                          <button
                            onClick={() => {
                              const all: Record<string, boolean> = {};
                              (Object.keys(CATEGORIES_META) as MythCategory[]).forEach(k => (all[k] = true));
                              setExpandedFolders(all);
                            }}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium border border-slate-200"
                          >
                            Άνοιγμα Φακέλων
                          </button>
                          <button
                            onClick={() => setExpandedFolders({})}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium border border-slate-200"
                          >
                            Κλείσιμο Όλων
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* MODE 1: PURE GENEALOGY TREE (CHAOS AS SINGLE COSMIC ROOT) */}
                  {treeViewMode === 'genealogy' && (
                    <div className="flex flex-col gap-1 max-h-[700px] overflow-y-auto pr-2">
                      {rootEntities.map(root => (
                        <TreeNodeItem
                          key={root.id}
                          entity={root}
                          entityMap={entityMap}
                          expandedNodes={expandedNodes}
                          selectedEntityId={selectedEntityId}
                          onToggle={toggleExpand}
                          onSelect={handleNodeClick}
                          depth={0}
                        />
                      ))}
                    </div>
                  )}

                  {/* MODE 2: CATEGORY FOLDERS (8 THEMATIC FOLDERS) */}
                  {treeViewMode === 'folders' && (
                    <div className="flex flex-col gap-2.5 max-h-[700px] overflow-y-auto pr-2">
                      {(Object.keys(CATEGORIES_META) as MythCategory[]).map(catKey => {
                        const meta = CATEGORIES_META[catKey];
                        const items = MYTH_ENTITIES.filter(e => e.category === catKey);
                        const isFolderOpen = !!expandedFolders[catKey];

                        return (
                          <div
                            key={catKey}
                            className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50 shadow-sm"
                          >
                            {/* Folder Header */}
                            <div
                              onClick={() =>
                                setExpandedFolders(prev => ({
                                  ...prev,
                                  [catKey]: !prev[catKey]
                                }))
                              }
                              className="flex items-center justify-between p-3 cursor-pointer bg-white hover:bg-slate-100 transition-colors border-b border-slate-200 select-none"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-blue-900 text-amber-300 flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                                  {meta.romanNumber}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-sm font-serif-greek text-blue-950 truncate">
                                      {meta.title}
                                    </h3>
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200 font-semibold shrink-0">
                                      {items.length} πρόσωπα
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                                    {meta.description}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 text-slate-500">
                                {isFolderOpen ? (
                                  <FolderOpen className="w-5 h-5 text-amber-600" />
                                ) : (
                                  <Folder className="w-5 h-5 text-slate-400" />
                                )}
                                {isFolderOpen ? (
                                  <ChevronDown className="w-4 h-4 text-blue-900" />
                                ) : (
                                  <ChevronRight className="w-4 h-4" />
                                )}
                              </div>
                            </div>

                            {/* Folder Contents */}
                            {isFolderOpen && (
                              <div className="p-2 sm:p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50/70">
                                {items.map(entity => {
                                  const isSelected = selectedEntityId === entity.id;
                                  return (
                                    <div
                                      key={entity.id}
                                      onClick={() => selectAndOpen(entity.id)}
                                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                        isSelected
                                          ? 'bg-sky-100/90 border-blue-800 text-blue-950 font-semibold shadow-sm'
                                          : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800'
                                      }`}
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                          <span className="font-bold text-xs sm:text-sm font-serif-greek text-blue-950 truncate">
                                            {entity.name}
                                          </span>
                                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-900 border border-amber-200 font-medium shrink-0">
                                            Γενεά {entity.generationLevel}
                                          </span>
                                        </div>
                                        <p className="text-[10px] text-slate-500 truncate font-serif-greek">
                                          {entity.epithet}
                                        </p>
                                        {entity.archetype && (
                                          <p className="text-[9.5px] text-amber-900/90 truncate font-medium mt-0.5">
                                            <strong className="text-amber-950">Αρχέτυπο:</strong> {entity.archetype}
                                          </p>
                                        )}
                                        <p className="text-[10px] text-slate-400 truncate">
                                          Γονείς: {entity.parentsDisplay}
                                        </p>
                                      </div>

                                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* EXPLORER BY CATEGORIES VIEW */}
              {activeTab === 'explorer' && (
                <div className="bg-white border-2 border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-md">
                  {/* Category Pills */}
                  <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-200">
                    <button
                      onClick={() => setSelectedCategory('ALL')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        selectedCategory === 'ALL'
                          ? 'bg-blue-900 text-white shadow-md'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      Όλα τα Πρόσωπα ({MYTH_ENTITIES.length})
                    </button>
                    {(Object.keys(CATEGORIES_META) as MythCategory[]).map(catKey => {
                      const count = MYTH_ENTITIES.filter(e => e.category === catKey).length;
                      return (
                        <button
                          key={catKey}
                          onClick={() => setSelectedCategory(catKey)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            selectedCategory === catKey
                              ? 'bg-blue-900 text-white font-semibold shadow-md'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                          }`}
                        >
                          {CATEGORIES_META[catKey].title} ({count})
                        </button>
                      );
                    })}
                  </div>

                  {/* Entities Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[650px] overflow-y-auto pr-1">
                    {MYTH_ENTITIES.filter(
                      e => selectedCategory === 'ALL' || e.category === selectedCategory
                    ).map(entity => (
                      <EntityCard
                        key={entity.id}
                        entity={entity}
                        isSelected={selectedEntityId === entity.id}
                        onClick={() => selectAndOpen(entity.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* TRIBES VIEW */}
              {activeTab === 'tribes' && (
                <div className="bg-white border-2 border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-md">
                  <div>
                    <h2 className="text-base font-bold font-serif-greek text-blue-950">
                      Τα 6 Μεγάλα Ελληνικά Φύλα από τον Έλληνα & τον Δία
                    </h2>
                    <p className="text-xs text-slate-600">
                      Η ιστορική και μυθολογική διακλάδωση των Ελλήνων σε περιοχές, διαλέκτους και πολιτισμικά κέντρα.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 max-h-[650px] overflow-y-auto pr-1">
                    {GREEK_TRIBES.map(tribe => (
                      <div
                        key={tribe.name}
                        className="p-4 bg-slate-50 border border-slate-200 hover:border-blue-600 rounded-xl flex flex-col gap-2.5 transition-all shadow-sm"
                      >
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                          <h3 className="text-base font-bold font-serif-greek text-blue-950 tracking-wider">
                            {tribe.name}
                          </h3>
                          <button
                            onClick={() => selectAndOpen(tribe.ancestorId)}
                            className="text-xs font-semibold px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 rounded-lg flex items-center gap-1"
                          >
                            <span>Γενάρχης: {tribe.ancestor}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-slate-500">Γεννήτορες:</span>{' '}
                            <span className="text-slate-900 font-semibold">{tribe.father}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Διάλεκτος:</span>{' '}
                            <span className="text-slate-900 font-semibold">{tribe.dialect}</span>
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-slate-500">Γεωγραφική Εξάπλωση:</span>{' '}
                            <span className="text-slate-900 font-semibold">{tribe.geographicSpread}</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                          {tribe.historicalSignificance}
                        </p>

                        <div className="text-[11px] text-amber-900 italic bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-md">
                          {tribe.ancientSourceSnippet}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SOURCES VIEW */}
              {activeTab === 'sources' && (
                <div className="bg-white border-2 border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-md">
                  <div>
                    <h2 className="text-base font-bold font-serif-greek text-blue-950">
                      Αρχαία Κείμενα & Πηγές της Ελληνικής Γενεαλογίας
                    </h2>
                    <p className="text-xs text-slate-600">
                      Αυθεντικά αποσπάσματα από τον Ησίοδο, τον Όμηρο, τον Θουκυδίδη, τον Απολλόδωρο, τον Πίνδαρο και τον Αριστοτέλη.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 max-h-[650px] overflow-y-auto pr-1">
                    {MYTH_ENTITIES.flatMap(e =>
                      e.ancientQuotes.map((q, idx) => ({ ...q, entityName: e.name, entityId: e.id, key: `${e.id}-${idx}` }))
                    ).map(item => (
                      <div
                        key={item.key}
                        className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-2 shadow-sm"
                      >
                        <div className="flex items-center justify-between text-xs border-b border-slate-200 pb-1.5">
                          <span className="font-bold text-blue-950 font-serif-greek">
                            {item.author} — {item.work}
                          </span>
                          <button
                            onClick={() => selectAndOpen(item.entityId)}
                            className="text-amber-800 hover:text-amber-600 font-semibold flex items-center gap-1"
                          >
                            <span>{item.entityName}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="text-xs font-serif-greek text-blue-950 leading-relaxed italic bg-sky-50/80 p-2.5 rounded-lg border border-sky-200">
                          {item.ancientGreekText}
                        </p>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          <span className="text-slate-500 font-semibold">Μετάφραση:</span> {item.translation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* D3 FORCE-DIRECTED GENEALOGY GRAPH VIEW */}
              {activeTab === 'graph' && (
                <GenealogyGraphView
                  selectedEntityId={selectedEntityId}
                  onSelectEntity={(id) => {
                    selectAndOpen(id, false);
                  }}
                  onNavigateToTree={(id) => {
                    setActiveTab('tree');
                    selectAndOpen(id, true);
                  }}
                />
              )}

              {/* STATIC GENEALOGY MAP & ATLAS VIEW */}
              {activeTab === 'static-map' && (
                <StaticGenealogyMap
                  onSelectEntity={(id) => {
                    selectAndOpen(id, false);
                  }}
                  onNavigateToTree={(id) => {
                    setActiveTab('tree');
                    selectAndOpen(id, true);
                  }}
                />
              )}

              {/* DUAL ENTITY COMPARE VIEW */}
              {activeTab === 'compare' && (
                <CompareView
                  initialEntityAId={compareEntityAId}
                  initialEntityBId={compareEntityBId}
                  onSelectEntity={(id) => {
                    selectAndOpen(id, false);
                  }}
                  onNavigateToTree={(id) => {
                    setActiveTab('tree');
                    selectAndOpen(id, true);
                  }}
                  onNavigateToGraph={(id) => {
                    setActiveTab('graph');
                    selectAndOpen(id, false);
                  }}
                />
              )}

              {/* LEXARITHMS & REVELATION VIEW */}
              {activeTab === 'lexarithms' && (
                <LexarithmView
                  onSelectEntity={(id) => {
                    setActiveTab('tree');
                    selectAndOpen(id, true);
                  }}
                />
              )}
            </>
          )}
        </div>

        {/* Right Detail Pane (Interactive Selection & Folder Expansion) */}
        {activeTab !== 'lexarithms' && activeTab !== 'graph' && activeTab !== 'static-map' && activeTab !== 'compare' && (
          <div id="inspector-panel" className="lg:col-span-5 flex flex-col scroll-mt-24">
            {selectedEntity ? (
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 flex flex-col gap-4 shadow-xl sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
                {/* Header */}
                <div className="flex items-start justify-between border-b border-slate-200 pb-3 gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 uppercase tracking-wide">
                        {CATEGORIES_META[selectedEntity.category]?.title || selectedEntity.category}
                      </span>
                      <span className="text-xs text-slate-500">Γενιά #{selectedEntity.generationLevel}</span>
                    </div>
                    <h2 className="text-2xl font-bold font-serif-greek text-blue-950 mt-1">
                      {selectedEntity.name}
                    </h2>
                    <p className="text-xs text-amber-800 font-serif-greek font-medium italic">{selectedEntity.epithet}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => openCompare(selectedEntity.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
                      title="Σύγκριση αυτής της οντότητας με άλλη (Compare View)"
                    >
                      <GitCompare className="w-3.5 h-3.5 text-amber-300" />
                      <span>Σύγκριση</span>
                    </button>
                  </div>
                </div>

              {/* Subtitle / Role */}
              <p className="text-xs text-slate-800 font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                {selectedEntity.subtitle}
              </p>

              {/* PARENTS & SPOUSES & CHILDREN QUICK ACTIONS */}
              <div className="flex flex-col gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <h3 className="text-xs font-bold text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-amber-600" />
                  Γενεαλογικές Ζεύξεις & Σχέσεις
                </h3>

                {/* Parents */}
                <div className="text-xs">
                  <span className="text-slate-500 font-medium">Γονείς: </span>
                  {selectedEntity.parentIds.length > 0 ? (
                    <div className="inline-flex flex-wrap gap-1 mt-1">
                      {selectedEntity.parentIds.map(pid => {
                        const p = entityMap.get(pid);
                        return (
                          <button
                            key={pid}
                            onClick={() => selectAndOpen(pid)}
                            className="px-2 py-0.5 bg-white hover:bg-sky-50 text-blue-950 rounded border border-slate-300 text-xs font-medium shadow-2xs"
                          >
                            {p ? p.name : pid}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-slate-800">{selectedEntity.parentsDisplay}</span>
                  )}
                </div>

                {/* Consort */}
                <div className="text-xs">
                  <span className="text-slate-500 font-medium">Σύζυγοι / Ζεύξεις: </span>
                  <span className="text-slate-800 font-medium">{selectedEntity.consortDisplay}</span>
                </div>

                {/* Children / Descendants Folder */}
                <div className="text-xs pt-1 border-t border-slate-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-slate-500 font-medium flex items-center gap-1">
                      <Baby className="w-3.5 h-3.5 text-amber-600" />
                      Παιδιά & Απόγονοι ({selectedEntity.childrenIds.length}):
                    </span>
                  </div>
                  {selectedEntity.childrenIds.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedEntity.childrenIds.map(cid => {
                        const child = entityMap.get(cid);
                        return (
                          <button
                            key={cid}
                            onClick={() => selectAndOpen(cid)}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
                          >
                            <span>{child ? child.name : cid}</span>
                            <ArrowRight className="w-3 h-3 text-amber-700" />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-slate-500 italic text-[11px]">{selectedEntity.childrenDisplay}</span>
                  )}
                </div>
              </div>

              {/* ARCHETYPE / ARCHETYPAL ATTRIBUTES */}
              {selectedEntity.archetype && (
                <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-gradient-to-br from-amber-50 via-sky-50 to-white border-2 border-amber-300 shadow-xs">
                  <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5 font-serif-greek">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    Αρχετυπική Ιδιότητα & Συμπαντικός Ρόλος
                  </span>
                  <p className="text-xs text-slate-800 font-medium leading-relaxed">
                    {selectedEntity.archetype}
                  </p>
                </div>
              )}

              {/* LEXARITHM & SACRED MATHEMATICAL ANALYSIS */}
              {selectedEntity.lexarithmAnalysis && (
                <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-gradient-to-br from-blue-950 to-slate-900 border-2 border-amber-500 shadow-md text-white">
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 font-serif-greek">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Λεξαριθμική & Ιερή Μαθηματική Συσχέτιση (1461)
                  </span>
                  <div className="text-xs text-sky-100 font-sans whitespace-pre-line leading-relaxed bg-blue-900/60 p-3 rounded-lg border border-blue-700/60">
                    {selectedEntity.lexarithmAnalysis}
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="flex flex-col gap-1.5 text-xs text-slate-800 leading-relaxed">
                <h3 className="font-bold text-blue-950 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                  Μυθολογική Αφήγηση & Ρόλος
                </h3>
                <p className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-slate-700">
                  {selectedEntity.description}
                </p>
              </div>

              {/* Symbolism */}
              {selectedEntity.symbolism && (
                <div className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-slate-500 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-600" /> Συμβολισμός & Έννοια:
                  </span>
                  <p className="text-slate-700 italic pl-1">{selectedEntity.symbolism}</p>
                </div>
              )}

              {/* Key Attributes Tags */}
              {selectedEntity.keyAttributes && selectedEntity.keyAttributes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedEntity.keyAttributes.map((attr, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-sky-50 text-[11px] text-blue-950 border border-sky-200 font-medium"
                    >
                      {attr}
                    </span>
                  ))}
                </div>
              )}

              {/* Ancient Quotes in Detail */}
              {selectedEntity.ancientQuotes && selectedEntity.ancientQuotes.length > 0 && (
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-200">
                  <h4 className="text-xs font-bold text-blue-950 flex items-center gap-1 font-serif-greek">
                    <Quote className="w-3.5 h-3.5 text-amber-600" /> Αρχαία Κείμενα ({selectedEntity.ancientQuotes.length})
                  </h4>
                  {selectedEntity.ancientQuotes.map((q, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex flex-col gap-1.5"
                    >
                      <div className="text-[11px] font-bold text-blue-950">
                        {q.author} — {q.work}
                      </div>
                      <p className="text-xs font-serif-greek text-blue-950 italic leading-relaxed">
                        {q.ancientGreekText}
                      </p>
                      <p className="text-[11px] text-slate-700 leading-normal border-t border-amber-200/80 pt-1">
                        {q.translation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-3 h-full shadow-md">
              <Users className="w-10 h-10 text-slate-400" />
              <p className="text-sm text-slate-500 font-medium">
                Επιλέξτε ένα πρόσωπο από το δέντρο ή την αναζήτηση για να δείτε αναλυτικά τις ζεύξεις και τα παιδιά του.
              </p>
            </div>
          )}
        </div>
      )}
      </main>

      {/* Mobile Floating Inspector Indicator / Jump button */}
      {selectedEntity && activeTab !== 'lexarithms' && (
        <div className="lg:hidden fixed bottom-3 left-3 right-3 z-30 bg-blue-950/95 backdrop-blur-md border-2 border-amber-400 rounded-2xl p-2.5 sm:p-3 shadow-2xl flex items-center justify-between gap-2 text-xs text-white">
          <div className="flex items-center gap-2 truncate">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
            <span className="truncate text-sky-100">
              Επιλεγμένο: <strong className="text-amber-300 font-serif-greek font-bold">{selectedEntity.name}</strong>
            </span>
          </div>
          <button
            onClick={() => {
              document.getElementById('inspector-panel')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-blue-950 font-bold shrink-0 flex items-center gap-1 shadow-md transition-all active:scale-95 text-xs font-serif-greek"
          >
            <span>Προβολή Καρτέλας</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Footer & Regal Copyright Seal */}
      <footer id="app-footer" className="mt-auto border-t-2 border-amber-500/70 bg-gradient-to-r from-blue-950 via-slate-950 to-blue-950 text-white py-6 px-4 sm:px-6 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          {/* Left Seal & Author Branding */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5">
            {/* Gilded Imperial Greek Seal Insignia */}
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 p-0.5 shadow-lg shadow-amber-950/50 ring-2 ring-amber-300/80 flex items-center justify-center shrink-0">
              <div className="w-full h-full rounded-full bg-blue-950 flex items-center justify-center border border-amber-400/80 text-amber-300">
                <ShieldCheck className="w-6 h-6 text-amber-400 drop-shadow-sm" />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                <span className="font-extrabold text-amber-300 font-serif-greek tracking-widest text-sm drop-shadow-sm">
                  «ΕΓΩ ΕΙΜΙ Η ΡΙΖΑ»
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-[10px] text-amber-300 font-bold uppercase tracking-wider shadow-xs">
                  ΑΥΘΕΝΤΙΚΗ ΣΦΡΑΓΙΣ ΠΝΕΥΜΑΤΙΚΩΝ ΔΙΚΑΙΩΜΑΤΩΝ ©
                </span>
              </div>

              {/* Classical Gilded Epigraphic Name Presentation */}
              <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap mt-1">
                <span className="text-xs text-sky-200 font-medium">Προγραμματιστής & Δημιουργός:</span>
                <span className="font-serif-greek font-extrabold text-sm sm:text-base tracking-widest uppercase bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] underline decoration-amber-400/70 decoration-2 underline-offset-4">
                  Ι Ω Α Ν Ν Η Σ &nbsp; Β Ε Λ Ο Υ Δ Ο Σ
                </span>
              </div>
            </div>
          </div>

          {/* Right Copyright Notice */}
          <div className="flex flex-col items-center md:items-end text-[11px] text-sky-200/90 gap-0.5 font-serif-greek">
            <span className="font-semibold text-white">Όλα τα πνευματικά δικαιώματα προστατεύονται © {new Date().getFullYear()}</span>
            <span className="text-amber-300/90">Πανδέκτης Ελληνικής Μυθολογίας, Γραικών & Θεογονίας</span>
            <span className="text-[10px] text-slate-400">Ιστορική, Φιλοσοφική & Λεξαριθμική Τεκμηρίωση</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Tree Node Item Component for Nested Folder Rendering
function TreeNodeItem({
  entity,
  entityMap,
  expandedNodes,
  selectedEntityId,
  onToggle,
  onSelect,
  depth
}: {
  entity: MythEntity;
  entityMap: Map<string, MythEntity>;
  expandedNodes: Record<string, boolean>;
  selectedEntityId: string | null;
  onToggle: (id: string, e?: React.MouseEvent) => void;
  onSelect: (id: string) => void;
  depth: number;
}) {
  const isExpanded = !!expandedNodes[entity.id];
  const isSelected = selectedEntityId === entity.id;
  const hasChildren = entity.childrenIds && entity.childrenIds.length > 0;

  // Resolve child objects
  const children = useMemo(() => {
    return (entity.childrenIds || [])
      .map(id => entityMap.get(id))
      .filter((c): c is MythEntity => !!c);
  }, [entity.childrenIds, entityMap]);

  // Cap depth indent for small mobile screens
  const indentPx = Math.min(depth * 14 + 6, 80);

  return (
    <div className="flex flex-col select-none">
      <div
        onClick={() => onSelect(entity.id)}
        className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all ${
          isSelected
            ? 'bg-sky-100/90 border-2 border-blue-800 text-blue-950 shadow-sm font-semibold'
            : 'hover:bg-slate-100 text-slate-800 border border-transparent'
        }`}
        style={{ paddingLeft: `${indentPx}px` }}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          {hasChildren ? (
            <button
              onClick={e => onToggle(entity.id, e)}
              className="p-1 hover:bg-slate-200 rounded-md text-slate-500 hover:text-blue-900 transition-colors shrink-0"
              aria-label="Toggle node"
            >
              {isExpanded ? <ChevronDown className="w-4 h-4 text-blue-900" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          ) : (
            <span className="w-5 sm:w-6 shrink-0" />
          )}

          <div className="flex flex-col min-w-0 flex-1 pr-1">
            <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
              <span className="font-bold text-xs sm:text-sm font-serif-greek text-slate-900 truncate">{entity.name}</span>
              <span className="text-[10px] text-amber-800 truncate hidden sm:inline font-serif-greek">
                ({entity.epithet})
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-500 truncate max-w-[200px] sm:max-w-xs">{entity.subtitle}</span>
            {entity.archetype && (
              <div className="mt-0.5 max-w-[240px] sm:max-w-md truncate">
                <span className="text-[9px] font-medium text-amber-900 bg-amber-50/90 px-1.5 py-0.2 rounded border border-amber-200/80 inline-block truncate">
                  ✨ <strong className="font-semibold text-amber-950">Αρχέτυπο:</strong> {entity.archetype}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {hasChildren && (
            <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200 font-medium">
              {entity.childrenIds.length} <span className="hidden sm:inline">τέκνα</span>
            </span>
          )}
          <button
            onClick={e => {
              e.stopPropagation();
              onSelect(entity.id);
            }}
            className="p-1 hover:text-blue-900 text-slate-400"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Render children recursively if expanded */}
      {hasChildren && isExpanded && (
        <div className="flex flex-col border-l-2 border-slate-300 ml-2.5 sm:ml-4 my-0.5">
          {children.map(child => (
            <TreeNodeItem
              key={child.id}
              entity={child}
              entityMap={entityMap}
              expandedNodes={expandedNodes}
              selectedEntityId={selectedEntityId}
              onToggle={onToggle}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Entity Grid Card
function EntityCard({
  entity,
  isSelected,
  onClick
}: {
  entity: MythEntity;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex flex-col gap-1.5 ${
        isSelected
          ? 'bg-sky-50 border-blue-800 shadow-md text-blue-950'
          : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800 shadow-xs'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm font-serif-greek text-blue-950">{entity.name}</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
          Γενιά #{entity.generationLevel}
        </span>
      </div>
      <p className="text-xs text-slate-600 font-medium line-clamp-1">{entity.subtitle}</p>
      {entity.archetype && (
        <div className="text-[10px] text-amber-900 bg-amber-50/80 px-2 py-0.5 rounded border border-amber-200 line-clamp-1">
          <strong className="text-amber-950 font-serif-greek">Αρχέτυπο:</strong> {entity.archetype}
        </div>
      )}
      <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-200">
        <span>Τέκνα: {entity.childrenIds.length}</span>
        <span className="text-amber-800 font-semibold flex items-center gap-0.5">
          Προβολή <ChevronRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
}
