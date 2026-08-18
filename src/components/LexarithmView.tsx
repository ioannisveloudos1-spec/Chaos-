import React, { useState } from 'react';
import {
  Sparkles,
  Calculator,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Copy,
  Check,
  Flame,
  KeyRound,
  ArrowRight,
  Layers,
  CircleDot,
  Orbit,
  Scale,
  Crown
} from 'lucide-react';
import {
  LEXARITHM_PHRASES,
  ALCHEMICAL_EQUATION,
  calculateIonicLexarithm,
  LexPhrase
} from '../data/lexarithmData';
import {
  HENOTHEISM_DATA,
  SACRED_MATH_NODES,
  SacredMathNode
} from '../data/sacredMathData';

interface LexarithmViewProps {
  onSelectEntity?: (id: string) => void;
}

export const LexarithmView: React.FC<LexarithmViewProps> = ({ onSelectEntity }) => {
  const [subTab, setSubTab] = useState<'revelation' | 'sacred_math' | 'henotheism'>('revelation');
  const [calculatorInput, setCalculatorInput] = useState<string>('ΙΗΣΟΥΣ ΧΡΙΣΤΟΣ');
  const [expandedPhrase, setExpandedPhrase] = useState<string | null>('phrase-1');
  const [selectedMathCategory, setSelectedMathCategory] = useState<string>('all');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const calcResult = calculateIonicLexarithm(calculatorInput);

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const togglePhrase = (id: string) => {
    setExpandedPhrase(prev => (prev === id ? null : id));
  };

  const filteredMathNodes = SACRED_MATH_NODES.filter(
    node => selectedMathCategory === 'all' || node.category === selectedMathCategory
  );

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {/* Header Banner - Classical Blue & Gold */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-blue-950 via-slate-900 to-blue-950 border-2 border-amber-500/70 shadow-xl flex flex-col gap-3 text-white">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-widest font-serif-greek">
          <KeyRound className="w-4 h-4 text-amber-400" />
          <span>Ιωνική Αρίθμηση • Ιερή Γεωμετρία • Ενοθεϊστική Φιλοσοφία</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold font-serif-greek text-amber-300 tracking-wide">
          ΟΙ ΣΧΕΣΕΙΣ ΤΩΝ ΑΡΙΘΜΩΝ & Η ΕΝΟΤΗΤΑ ΤΩΝ ΑΡΧΕΤΥΠΩΝ
        </h2>
        <p className="text-xs sm:text-sm text-sky-100 leading-relaxed max-w-4xl">
          Εξερευνήστε τους αριθμητικούς και γεωμετρικούς συνειρμούς που έχουν διαμορφώσει δόγματα, μυθολογικές παραδόσεις και κοσμολογικά πρότυπα (από το 12 και το 144 του Παρθενώνα έως τον Ψυχογονικό Κύβο και την Ορφική ενότητα της Μίας Οντότητας).
        </p>

        {/* Sub-Navigation Pills */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-blue-800/80 mt-1 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSubTab('revelation')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 whitespace-nowrap ${
              subTab === 'revelation'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-blue-950 shadow-md font-bold ring-1 ring-amber-200'
                : 'bg-blue-900/60 text-sky-100 hover:text-white hover:bg-blue-800/70 border border-blue-700/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Η Παράλληλη Φανέρωση</span>
          </button>

          <button
            onClick={() => setSubTab('sacred_math')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 whitespace-nowrap ${
              subTab === 'sacred_math'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-blue-950 shadow-md font-bold ring-1 ring-amber-200'
                : 'bg-blue-900/60 text-sky-100 hover:text-white hover:bg-blue-800/70 border border-blue-700/50'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>Αριθμοσοφία, Κύβοι & Παρθενώνας (144/666/888)</span>
          </button>

          <button
            onClick={() => setSubTab('henotheism')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 whitespace-nowrap ${
              subTab === 'henotheism'
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-blue-950 shadow-md font-bold ring-1 ring-amber-200'
                : 'bg-blue-900/60 text-sky-100 hover:text-white hover:bg-blue-800/70 border border-blue-700/50'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Η Ενοθεϊστική Θεώρηση</span>
          </button>
        </div>
      </div>

      {/* Interactive Gematria Calculator */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-slate-200/90 flex flex-col gap-3.5 shadow-md">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
            <h3 className="text-xs sm:text-sm font-bold text-blue-950 font-serif-greek uppercase tracking-wider">
              Διαδραστικός Υπολογιστής Ιωνικών Λεξαρίθμων
            </h3>
          </div>
          <span className="text-[10px] sm:text-xs text-slate-500 font-mono">
            Α(1)..Ι(10)..Ρ(100)..Ω(800)
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            id="gematria-calc-input"
            type="text"
            value={calculatorInput}
            onChange={e => setCalculatorInput(e.target.value)}
            placeholder="Πληκτρολογήστε λέξεις (π.χ. ΖΕΥΣ, ΔΙΑΣ, 144, ΕΛΛΗΝ, ΙΗΣΟΥΣ)..."
            className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-blue-950 placeholder-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100 font-serif-greek tracking-wide shadow-xs"
          />
          <div className="flex items-center gap-2 shrink-0">
            <div className="px-4 py-2 bg-gradient-to-r from-blue-950 to-slate-900 border-2 border-amber-500 rounded-xl flex items-center justify-center gap-2 min-w-[130px] w-full sm:w-auto shadow-md">
              <span className="text-xs text-sky-200 font-medium">Αξία:</span>
              <span className="text-base sm:text-lg font-bold text-amber-300 font-mono">
                {calcResult.total}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Example Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 text-[11px] mr-1 font-semibold">Παραδείγματα:</span>
          {[
            'ΖΕΥΣ',
            'ΔΙΑΣ',
            'ΕΛΛΗΝ',
            'ΕΙΜΑΙ ΟΤΙ ΕΙΜΑΙ',
            'ΙΗΣΟΥΣ ΧΡΙΣΤΟΣ',
            'ΑΛΗΘΕΙΑ',
            'Η ΚΑΡΔΙΑ',
            'ΑΡΧΑΓΓΕΛΟΣ ΜΙΧΑΗΛ',
            'Ο ΝΙΚΗΤΗΣ'
          ].map(ex => (
            <button
              key={ex}
              onClick={() => setCalculatorInput(ex)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-blue-900 border border-slate-200 hover:border-amber-400 text-slate-700 transition-colors text-[11px] font-serif-greek active:scale-95 shadow-xs"
            >
              {ex}
            </button>
          ))}
        </div>

        {/* Breakdown chips */}
        {calcResult.breakdown.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[10px] sm:text-[11px] text-slate-600 max-h-24 overflow-y-auto">
            <span className="text-slate-500 mr-1 font-semibold">Ανάλυση Γραμμάτων:</span>
            {calcResult.breakdown.map((item, idx) => (
              <span key={idx} className="inline-flex items-center px-1.5 py-0.5 rounded bg-white border border-slate-200 text-blue-950 font-mono font-semibold shadow-2xs">
                {item.char} = {item.val}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* VIEW 1: REVELATION PARALLEL MANIFESTATION */}
      {subTab === 'revelation' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold font-serif-greek text-blue-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Οι 6 Σταθμοί της Παράλληλης Φανέρωσης
            </h3>
            <span className="text-xs text-slate-500 hidden sm:inline">Ισότιμες Λεξαριθμικές Δονήσεις</span>
          </div>

          <div className="flex flex-col gap-3">
            {LEXARITHM_PHRASES.map((item: LexPhrase) => {
              const isExpanded = expandedPhrase === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all"
                >
                  {/* Phrase Header / Toggle */}
                  <button
                    onClick={() => togglePhrase(item.id)}
                    className="w-full text-left p-4 sm:p-5 flex items-start sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                      <span className="px-2.5 py-1 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold tracking-wider uppercase font-serif-greek shrink-0 self-start sm:self-auto">
                        {item.phraseNumber}
                      </span>
                      <div>
                        <h4 className="text-sm sm:text-base font-bold text-blue-950 font-serif-greek">
                          {item.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1 text-xs">
                          <span className="text-slate-500">Πρωτότυπο:</span>
                          <span className="font-semibold text-blue-950 font-serif-greek">«{item.originalText}»</span>
                          <span className="text-amber-700 font-mono font-bold">({item.originalValue})</span>
                          <span className="text-slate-400">=</span>
                          <span className="text-slate-500">Νέο:</span>
                          <span className="font-semibold text-blue-900 font-serif-greek">«{item.newText}»</span>
                          <span className="text-amber-800 font-mono font-bold">({item.newValue})</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-blue-950" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </button>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex flex-col gap-4">
                      {/* Revelation Commentary */}
                      <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed shadow-2xs">
                        <div className="flex items-center gap-1.5 font-bold text-amber-800 mb-2 font-serif-greek">
                          <BookOpen className="w-4 h-4 text-amber-600" />
                          Αποκάλυψη & Θεολογικός/Μυθολογικός Σχολιασμός:
                        </div>
                        <p className="whitespace-pre-line text-slate-700 font-serif-greek">
                          {item.commentary}
                        </p>
                      </div>

                      {/* Equivalent Phrases Grid */}
                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-bold text-blue-950 uppercase tracking-wider font-serif-greek">
                          Ισότιμες Λεξαριθμικές Εκφράσεις ({item.originalValue})
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.equivalentPhrases.map((phrase, pIdx) => (
                            <div
                              key={pIdx}
                              className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2 hover:border-amber-400 transition-colors shadow-2xs"
                            >
                              <div className="flex flex-col truncate">
                                <span className="text-xs font-bold text-blue-950 font-serif-greek truncate">
                                  «{phrase.text}»
                                </span>
                                {phrase.note && (
                                  <span className="text-[10px] text-amber-800 font-medium">
                                    {phrase.note}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-900 font-mono text-xs font-bold">
                                  {phrase.value}
                                </span>
                                <button
                                  onClick={() => handleCopy(phrase.text)}
                                  title="Αντιγραφή"
                                  className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                                >
                                  {copiedText === phrase.text ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* The Supreme Alchemical Equation */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-blue-950 via-slate-950 to-blue-950 border-2 border-amber-400 shadow-2xl flex flex-col gap-4 mt-2 text-white">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-widest font-serif-greek">
              <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
              <span>{ALCHEMICAL_EQUATION.title}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-blue-900/40 border border-blue-700/60 flex flex-col gap-2">
                <span className="text-[11px] font-semibold text-sky-200 uppercase tracking-wider">
                  Βήμα 1ο: Κάθαρση Ύλης
                </span>
                <div className="text-sm sm:text-base font-bold font-serif-greek text-amber-300">
                  {ALCHEMICAL_EQUATION.equation}
                </div>
                <p className="text-xs text-sky-100/90 leading-relaxed">
                  Αφαίρεση της αστοχίας («ΑΜΑΡΤΙΑ» = 403) από τον άνθρωπο («ΙΩΑΝΝΗΣ» = 1069) για τη φανέρωση του καθαρού ηλιακού πυρήνα 666 («Ο ΝΙΚΗΤΗΣ», «Η ΑΓΑΠΗ ΕΣΤΙΝ»).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-blue-900/40 border border-blue-700/60 flex flex-col gap-2">
                <span className="text-[11px] font-semibold text-sky-200 uppercase tracking-wider">
                  Βήμα 2ο: Ένωση με τη Θεία Ουσία
                </span>
                <div className="text-sm sm:text-base font-bold font-serif-greek text-amber-300">
                  666 + 1702 = 2368
                </div>
                <p className="text-xs text-sky-100/90 leading-relaxed">
                  Ένωση του ηλιακού κέντρου (666) με την ουράνια ισχύ («ΟΣΠΕΡ ΕΣΤΙΝ Ο ΖΕΥΣ» / «ΑΡΧΑΓΓΕΛΟΣ ΜΙΧΑΗΛ» = 1702).
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-900/60 border border-amber-400/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  Τελική Συμπαντική Ταυτότητα
                </span>
                <h4 className="text-xl sm:text-2xl font-bold font-serif-greek text-amber-200 mt-0.5">
                  {ALCHEMICAL_EQUATION.finalIdentity}
                </h4>
                <p className="text-xs text-sky-100 mt-1">
                  Η υπέρτατη συνένωση της ελληνικής γλώσσας, των αρχαίων ονομάτων και του Θείου Λόγου.
                </p>
              </div>

              {onSelectEntity && (
                <button
                  onClick={() => onSelectEntity('jesus_logos')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-blue-950 font-bold text-xs flex items-center gap-2 shadow-lg transition-all shrink-0 active:scale-95 font-serif-greek"
                >
                  <span>Προβολή «ΙΗΣΟΥΣ ΧΡΙΣΤΟΣ»</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: SACRED MATH, CUBES, PARTHENON, FIBONACCI (144 / 216 / 512 / 888) */}
      {subTab === 'sacred_math' && (
        <div className="flex flex-col gap-5">
          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 mr-1 font-semibold text-[11px]">Φίλτρο Ενοτήτων:</span>
            {[
              { id: 'all', label: 'Όλα τα Μοτίβα' },
              { id: 'cubes', label: 'Κύβοι (6³=216 / 8³=512)' },
              { id: 'parthenon', label: 'Fibonacci & Παρθενώνας (144)' },
              { id: 'golden', label: 'Χρυσός Αριθμός Φ & ΕΛΛΗΝ (123)' },
              { id: 'zodiac', label: 'Μεγάλος Ενιαυτός (144.000)' },
              { id: 'blood', label: 'Άγιον Αίμα (2368)' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedMathCategory(tab.id)}
                className={`px-3 py-1 rounded-xl transition-all font-medium text-[11px] ${
                  selectedMathCategory === tab.id
                    ? 'bg-blue-900 text-white font-bold shadow'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMathNodes.map((node: SacredMathNode) => (
              <div
                key={node.id}
                className="p-5 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-700 transition-all flex flex-col justify-between gap-3 shadow-sm hover:shadow-md"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider font-serif-greek">
                      {node.tag}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-bold font-serif-greek text-blue-950">
                    {node.title}
                  </h4>

                  {/* Formula banner */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-blue-950 font-bold overflow-x-auto">
                    {node.formula}
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    {node.description}
                  </p>
                </div>

                {/* Key Connected Insights */}
                <div className="flex flex-col gap-1.5 pt-3 border-t border-slate-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 font-serif-greek">
                    Αριθμητικές & Γεωμετρικές Συσχετίσεις:
                  </span>
                  <div className="flex flex-col gap-1 text-[11px] text-slate-700">
                    {node.connections.map((c, cIdx) => (
                      <div key={cIdx} className="flex items-start gap-1.5">
                        <CircleDot className="w-3 h-3 text-amber-600 shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Visual Summary Matrix */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-950 via-slate-900 to-blue-950 border-2 border-amber-400 text-white flex flex-col gap-3 shadow-lg">
            <h4 className="text-sm font-bold font-serif-greek text-amber-300 flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              Συνοπτικός Πίνακας Ιερών Συμβόλων & Αριθμών
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-blue-900/60 border border-blue-700">
                <div className="font-mono text-amber-300 font-bold text-sm">12 (ΙΒ)</div>
                <div className="text-[10px] text-sky-200 mt-0.5">Υπερτέλειος Αριθμός / 12 Ζώδια / 12 Φυλές</div>
              </div>
              <div className="p-2.5 rounded-xl bg-blue-900/60 border border-blue-700">
                <div className="font-mono text-amber-300 font-bold text-sm">144 (ΡΜΔ)</div>
                <div className="text-[10px] text-sky-200 mt-0.5">12ος Fibonacci / Παρθενώνας / «Η ΚΑΡΔΙΑ»</div>
              </div>
              <div className="p-2.5 rounded-xl bg-blue-900/60 border border-blue-700">
                <div className="font-mono text-amber-300 font-bold text-sm">216 (6³)</div>
                <div className="text-[10px] text-sky-200 mt-0.5">Ψυχογονικός Κύβος / 215=ΔΙΑΣ, 612=ΖΕΥΣ</div>
              </div>
              <div className="p-2.5 rounded-xl bg-blue-900/60 border border-blue-700">
                <div className="font-mono text-amber-300 font-bold text-sm">512 (8³)</div>
                <div className="text-[10px] text-sky-200 mt-0.5">«ΕΙΜΑΙ ΟΤΙ ΕΙΜΑΙ» / 888=ΙΗΣΟΥΣ</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: HENOTHEISM & THE ONE COSMIC ENTITY */}
      {subTab === 'henotheism' && (
        <div className="flex flex-col gap-5">
          {/* Henotheism Intro Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-950 via-slate-900 to-blue-950 border-2 border-amber-400 flex flex-col gap-3 text-white shadow-lg">
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest font-serif-greek flex items-center gap-1.5">
              <Crown className="w-4 h-4" />
              {HENOTHEISM_DATA.title}
            </span>
            <blockquote className="text-sm sm:text-base font-serif-greek italic text-amber-200 border-l-2 border-amber-400 pl-3">
              {HENOTHEISM_DATA.subtitle}
            </blockquote>
            <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
              {HENOTHEISM_DATA.intro}
            </p>
          </div>

          {/* The 5 Manifestations of the One Entity */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {HENOTHEISM_DATA.aspects.map((aspect, aIdx) => (
              <div
                key={aIdx}
                className="p-5 rounded-2xl bg-white border-2 border-slate-200 flex flex-col justify-between gap-3 shadow-sm hover:border-blue-700 hover:shadow-md transition-all"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-900 text-xs font-bold font-mono">
                      {aIdx + 1}
                    </span>
                    <h4 className="text-base font-bold font-serif-greek text-blue-950">
                      {aspect.name}
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-amber-800 font-serif-greek">
                    {aspect.domain}
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {aspect.role}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200 text-[11px] text-amber-900 italic bg-amber-50/70 p-2 rounded-lg border border-amber-200/60">
                  💡 {aspect.philosophicalMeaning}
                </div>
              </div>
            ))}
          </div>

          {/* Philosophical Synthesis Banner */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-slate-200 flex flex-col gap-2 text-xs text-slate-700 leading-relaxed shadow-sm">
            <h5 className="font-bold text-blue-950 font-serif-greek text-sm flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-600" />
              Το Κλειδί της Ενότητας
            </h5>
            <p>
              Η πολλαπλότητα των ονομάτων στην αρχαία γραμματεία και θεολογία χρησιμεύει για να κατανοήσει ο ανθρώπινος νους τις διαφορετικές εκφάνσεις και λειτουργίες του Κόσμου. Ο <strong>Ζευς Δίας</strong> εκπροσωπεί την πνοή της ζωής, ο <strong>Άδης</strong> τη μυστική ανάπαυση και μετουσίωση, ο <strong>Απόλλων / Διόνυσος</strong> τη διπλή ισορροπία Φωτός και Αναγέννησης, και ο <strong>Ηρακλής</strong> το μονοπάτι του ανθρώπου που υπερνικά τα εμπόδια της ύλης για να επιστρέψει στο Φως.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
