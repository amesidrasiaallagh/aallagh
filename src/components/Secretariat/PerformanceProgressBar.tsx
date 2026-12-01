import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { normalizeStationCode, isStationEqual } from '../../utils/textUtils';
import { PatrolPerformance } from '../../types';
import {
  CheckCircle2,
  Clock,
  Radio,
  ChevronDown,
  ChevronUp,
  Filter,
  Check,
  RotateCcw,
  Sparkles,
  Info,
} from 'lucide-react';

/**
 * Checks if a station code is one of the special excluded stations:
 * Α 106Α, Α 106Α1, Α 106Α2 (including Latin/Greek and space variations)
 */
export function isSpecialExcludedStation(code: string): boolean {
  if (!code) return false;
  const clean = code.trim().toUpperCase().replace(/[\s\/\-_.]/g, '').replace(/A/g, 'Α');
  return clean === 'Α106Α' || clean === 'Α106Α1' || clean === 'Α106Α2';
}

/**
 * Checks if a station has entered/submitted performance
 * Returns true ONLY when the station or secretariat has explicitly submitted the performance.
 */
export function hasEnteredPerformance(p?: PatrolPerformance | null): boolean {
  if (!p) return false;
  return Boolean(p.submitted);
}

interface StationProgressItem {
  code: string;
  normCode: string;
  center: 'A' | 'B' | 'E' | 'AKINHTA';
  centerLabel: string;
  label?: string;
  hasSubmitted: boolean;
  performance?: PatrolPerformance;
}

export const PerformanceProgressBar: React.FC<{
  onSelectStation?: (stationCode: string) => void;
  compact?: boolean;
  defaultExpanded?: boolean;
}> = ({ onSelectStation, compact = false, defaultExpanded = false }) => {
  const { shift, updatePerformance } = useShift();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [filterMode, setFilterMode] = useState<'ALL' | 'PENDING' | 'SUBMITTED'>('ALL');
  const [selectedCenter, setSelectedCenter] = useState<string>('ALL');

  const handleToggleSubmission = async (stationCode: string, currentPerf?: PatrolPerformance) => {
    if (shift.isLocked) return;
    const isSub = Boolean(currentPerf?.submitted);
    const newStatus = !isSub;
    await updatePerformance(stationCode, {
      submitted: newStatus,
      submittedAt: newStatus ? (currentPerf?.submittedAt || new Date().toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' })) : undefined,
    });
  };

  // Helper to fetch performance for a station
  const getPerf = (code: string, center?: string): PatrolPerformance => {
    const direct = shift.performances[code];
    if (direct) return direct;
    const matchKey = Object.keys(shift.performances || {}).find(k => isStationEqual(k, code));
    if (matchKey && shift.performances[matchKey]) return shift.performances[matchKey];
    return {
      stationCode: code,
      center: (center || 'A') as any,
      submitted: false,
      smataKentrou: 0,
      elegxoiOximaton: 0,
      elegxoiAtomonImedapoi: 0,
      elegxoiAtomonAllodapoi: 0,
      prosagogesImedapoi: 0,
      prosagogesAllodapoi: 0,
      minyseisGenika: 0,
      troxPointSystem: 0,
      troxLoipesKliseis: 0,
      troxStathmefseis: 0,
      troxMynyseisKOK: 0,
      syllipseisListia: 0,
      syllipseisArpagiTsantas: 0,
      syllipseisOpla: 0,
      syllipseisNarkotika: 0,
      syllipseisKlopesDiarrixeis: 0,
      syllipseisLoipaAdikimata: 0,
      anevreseisAftokinita: 0,
      anevreseisDikyKla: 0,
    };
  };

  // 1. Gather all active stations per center
  const aRaw = (shift.stations?.aKentros || []).map(code => ({ code, center: 'A' as const, centerLabel: "Α' Κέντρο" }));
  const bRaw = (shift.stations?.bKentros || []).map(code => ({ code, center: 'B' as const, centerLabel: "Β' Κέντρο" }));
  const eRaw = (shift.stations?.eKentros || []).map(code => ({ code, center: 'E' as const, centerLabel: "Ε' Κέντρο" }));
  const akinhtaRaw = (shift.stations?.akinhta || []).map(a => ({ code: a.code, label: a.label, center: 'AKINHTA' as const, centerLabel: "Ακίνητα" }));

  const allRawStations = [...aRaw, ...bRaw, ...eRaw, ...akinhtaRaw];

  // 2. Filter out duplicates AND strictly exclude special stations: Α 106Α, Α 106Α1, Α 106Α2
  const seen = new Set<string>();
  const eligibleStations: StationProgressItem[] = [];

  for (const s of allRawStations) {
    const norm = normalizeStationCode(s.code || '');
    if (!norm || seen.has(norm)) continue;
    
    // STRICT EXCLUSION CHECK
    if (isSpecialExcludedStation(norm) || isSpecialExcludedStation(s.code)) {
      continue;
    }

    seen.add(norm);
    const perf = getPerf(s.code, s.center);
    const isSubmitted = hasEnteredPerformance(perf);

    eligibleStations.push({
      code: s.code,
      normCode: norm,
      center: s.center,
      centerLabel: s.centerLabel,
      label: s.label,
      hasSubmitted: isSubmitted,
      performance: perf,
    });
  }

  // Counts & Percentages
  const totalStationsCount = eligibleStations.length;
  const submittedStations = eligibleStations.filter(s => s.hasSubmitted);
  const pendingStations = eligibleStations.filter(s => !s.hasSubmitted);

  const submittedCount = submittedStations.length;
  const pendingCount = pendingStations.length;
  const percentage = totalStationsCount > 0 ? Math.round((submittedCount / totalStationsCount) * 100) : 0;

  // Center Breakdowns
  const getCenterStats = (centerKey: 'A' | 'B' | 'E' | 'AKINHTA') => {
    const list = eligibleStations.filter(s => s.center === centerKey);
    const sub = list.filter(s => s.hasSubmitted).length;
    const pend = list.length - sub;
    const pct = list.length > 0 ? Math.round((sub / list.length) * 100) : 0;
    return { total: list.length, submitted: sub, pending: pend, percentage: pct };
  };

  const aStats = getCenterStats('A');
  const bStats = getCenterStats('B');
  const eStats = getCenterStats('E');
  const akinhtaStats = getCenterStats('AKINHTA');

  // Filtered list for display
  const displayedStations = eligibleStations.filter(s => {
    if (selectedCenter !== 'ALL' && s.center !== selectedCenter) return false;
    if (filterMode === 'PENDING' && s.hasSubmitted) return false;
    if (filterMode === 'SUBMITTED' && !s.hasSubmitted) return false;
    return true;
  });

  return (
    <div className={`bg-slate-900/95 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl p-4 sm:p-5 ${expanded ? 'space-y-4' : 'space-y-3'} no-print text-white transition-all`}>
      {/* Top Main Progress Bar Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 border border-blue-400/40 flex items-center justify-center shadow-lg shadow-blue-950/60 shrink-0">
            <Radio className="w-5 h-5 sm:w-6 sm:h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-lg font-black tracking-wide text-white uppercase flex items-center gap-2">
                ΚΑΤΑΧΩΡΗΣΗ ΑΠΟΔΟΣΗΣ ΣΤΑΘΜΩΝ
              </h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-black border ${
                percentage === 100
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : percentage >= 50
                  ? 'bg-blue-500/20 text-blue-300 border-blue-400/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
              }`}>
                {percentage}% ΟΛΟΚΛΗΡΩΣΗ
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 flex-wrap">
              <span>{submittedCount} από {totalStationsCount} σταθμούς</span>
              <span className="text-slate-600">•</span>
              <span className="text-amber-400/90 font-medium text-[11px] flex items-center gap-1">
                <Info className="w-3.5 h-3.5 shrink-0" />
                Εξαιρούνται οι ειδικοί σταθμοί Α 106Α, Α 106Α1, Α 106Α2
              </span>
            </p>
          </div>
        </div>

        {/* Action Toggle to Expand/Collapse Station Badges */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-white/10 shadow-sm"
          >
            <span>{expanded ? 'Σύμπτυξη Λίστας' : 'Ανάπτυξη Λίστας'}</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Graphical Visual Progress Bar - ALWAYS VISIBLE */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs font-bold">
          <span className="text-slate-300">
            Ποσοστό Καταχώρησης Βάρδιας: <strong className="text-white font-mono">{submittedCount}</strong> από <strong className="text-white font-mono">{totalStationsCount}</strong>
          </span>
          <span className={`font-mono font-black text-sm ${
            percentage === 100 ? 'text-emerald-400' : percentage >= 50 ? 'text-blue-400' : 'text-amber-400'
          }`}>
            {percentage}%
          </span>
        </div>

        {/* Multi-tier Progress Bar Track */}
        <div className="w-full h-3.5 bg-slate-950 rounded-full border border-white/15 overflow-hidden p-0.5 shadow-inner">
          <div
            className={`h-full rounded-full transition-all duration-700 shadow-md ${
              percentage === 100
                ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 shadow-emerald-500/50'
                : percentage >= 50
                ? 'bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 shadow-blue-500/50'
                : 'bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-400 shadow-amber-500/50'
            }`}
            style={{ width: `${Math.max(percentage, totalStationsCount > 0 ? 3 : 0)}%` }}
          />
        </div>
      </div>

      {/* Detailed Analysis & Station Lists (Visible ONLY when expanded) */}
      {expanded && (
        <div className="space-y-4 pt-1 animate-fadeIn">
          {/* KPI Cards: Submitted vs Remaining vs Total */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Card 1: Submitted (Έχουν Βάλει) */}
            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-3.5 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                  ΕΧΟΥΝ ΒΑΛΕΙ ΑΠΟΔΟΣΗ
                </span>
                <div className="text-2xl font-black text-white font-mono flex items-baseline gap-1.5">
                  <span>{submittedCount}</span>
                  <span className="text-xs font-bold text-emerald-300">/ {totalStationsCount}</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            {/* Card 2: Remaining (Απομένουν) */}
            <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-3.5 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                  ΑΠΟΜΕΝΟΥΝ (ΕΚΚΡΕΜΟΥΝ)
                </span>
                <div className="text-2xl font-black text-amber-200 font-mono flex items-baseline gap-1.5">
                  <span>{pendingCount}</span>
                  <span className="text-xs font-bold text-amber-300">Σταθμοί</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            {/* Card 3: Total Eligible Stations */}
            <div className="bg-blue-950/40 border border-blue-500/30 rounded-2xl p-3.5 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block">
                  ΣΥΝΟΛΟ ΣΤΑΘΜΩΝ ΒΑΡΔΙΑΣ
                </span>
                <div className="text-2xl font-black text-white font-mono flex items-baseline gap-1.5">
                  <span>{totalStationsCount}</span>
                  <span className="text-xs font-bold text-blue-300">Περιπολικά</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400">
                <Sparkles className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Center Mini Breakdown Bars */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
            {/* A Center */}
            <div
              onClick={() => setSelectedCenter(selectedCenter === 'A' ? 'ALL' : 'A')}
              className={`p-2.5 rounded-xl border transition cursor-pointer ${
                selectedCenter === 'A'
                  ? 'bg-blue-900/40 border-blue-400 ring-1 ring-blue-400/50'
                  : 'bg-slate-950/60 border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-1">
                <span className="text-amber-300">Α' ΚΕΝΤΡΟ</span>
                <span className="font-mono text-white text-[11px]">{aStats.submitted}/{aStats.total}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${aStats.percentage}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                <span>{aStats.percentage}%</span>
                <span>{aStats.pending > 0 ? `${aStats.pending} εκκρεμ.` : 'Ολοκληρώθηκε'}</span>
              </div>
            </div>

            {/* B Center */}
            <div
              onClick={() => setSelectedCenter(selectedCenter === 'B' ? 'ALL' : 'B')}
              className={`p-2.5 rounded-xl border transition cursor-pointer ${
                selectedCenter === 'B'
                  ? 'bg-blue-900/40 border-blue-400 ring-1 ring-blue-400/50'
                  : 'bg-slate-950/60 border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-1">
                <span className="text-blue-300">Β' ΚΕΝΤΡΟ</span>
                <span className="font-mono text-white text-[11px]">{bStats.submitted}/{bStats.total}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-400 rounded-full transition-all duration-500"
                  style={{ width: `${bStats.percentage}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                <span>{bStats.percentage}%</span>
                <span>{bStats.pending > 0 ? `${bStats.pending} εκκρεμ.` : 'Ολοκληρώθηκε'}</span>
              </div>
            </div>

            {/* E Center */}
            <div
              onClick={() => setSelectedCenter(selectedCenter === 'E' ? 'ALL' : 'E')}
              className={`p-2.5 rounded-xl border transition cursor-pointer ${
                selectedCenter === 'E'
                  ? 'bg-blue-900/40 border-blue-400 ring-1 ring-blue-400/50'
                  : 'bg-slate-950/60 border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-1">
                <span className="text-purple-300">Ε' ΚΕΝΤΡΟ</span>
                <span className="font-mono text-white text-[11px]">{eStats.submitted}/{eStats.total}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-400 rounded-full transition-all duration-500"
                  style={{ width: `${eStats.percentage}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                <span>{eStats.percentage}%</span>
                <span>{eStats.pending > 0 ? `${eStats.pending} εκκρεμ.` : 'Ολοκληρώθηκε'}</span>
              </div>
            </div>

            {/* Akinhta */}
            <div
              onClick={() => setSelectedCenter(selectedCenter === 'AKINHTA' ? 'ALL' : 'AKINHTA')}
              className={`p-2.5 rounded-xl border transition cursor-pointer ${
                selectedCenter === 'AKINHTA'
                  ? 'bg-blue-900/40 border-blue-400 ring-1 ring-blue-400/50'
                  : 'bg-slate-950/60 border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-1">
                <span className="text-emerald-300">ΑΚΙΝΗΤΑ</span>
                <span className="font-mono text-white text-[11px]">{akinhtaStats.submitted}/{akinhtaStats.total}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${akinhtaStats.percentage}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                <span>{akinhtaStats.percentage}%</span>
                <span>{akinhtaStats.pending > 0 ? `${akinhtaStats.pending} εκκρεμ.` : 'Ολοκληρώθηκε'}</span>
              </div>
            </div>
          </div>

          {/* Expandable Interactive Section: Station Pills and Fast Toggles */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            {/* Controls Bar: Filters */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => setFilterMode('ALL')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    filterMode === 'ALL' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Όλοι ({eligibleStations.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('PENDING')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${
                    filterMode === 'PENDING' ? 'bg-amber-600 text-white shadow' : 'text-amber-400 hover:text-amber-300'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Εκκρεμούν ({pendingCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('SUBMITTED')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${
                    filterMode === 'SUBMITTED' ? 'bg-emerald-600 text-white shadow' : 'text-emerald-400 hover:text-emerald-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Έχουν Βάλει ({submittedCount})</span>
                </button>
              </div>

              {selectedCenter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setSelectedCenter('ALL')}
                  className="text-xs text-blue-300 hover:text-blue-200 underline font-semibold cursor-pointer"
                >
                  Επαναφορά φίλτρου κέντρου
                </button>
              )}
            </div>

            {/* Station Pills Grid */}
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 bg-slate-950/70 rounded-2xl border border-white/10">
              {displayedStations.length === 0 ? (
                <div className="text-center w-full py-4 text-xs text-slate-400">
                  {filterMode === 'PENDING'
                    ? '🎉 Εξαιρετικά! Δεν υπάρχουν εκκρεμείς σταθμοί σε αυτή την επιλογή.'
                    : 'Δεν βρέθηκαν σταθμοί με τα επιλεγμένα κριτήρια.'}
                </div>
              ) : (
                displayedStations.map((station) => {
                  const isSubmitted = station.hasSubmitted;
                  return (
                    <div
                      key={station.code}
                      onClick={() => {
                        handleToggleSubmission(station.code, station.performance);
                        onSelectStation?.(station.code);
                      }}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition text-xs font-mono select-none cursor-pointer hover:scale-102 hover:shadow-md ${
                        isSubmitted
                          ? 'bg-emerald-950/60 hover:bg-emerald-900/80 border-emerald-500/50 text-emerald-200 shadow-xs'
                          : 'bg-amber-950/50 hover:bg-amber-900/70 border-amber-500/50 text-amber-200'
                      }`}
                      title={
                        isSubmitted
                          ? `${station.code}: ΥΠΟΒΛΗΘΗΚΕ. Κάντε κλικ για αλλαγή σε ΕΚΚΡΕΜΕΙ.`
                          : `${station.code}: ΕΚΚΡΕΜΕΙ. Κάντε κλικ για αλλαγή σε ΥΠΟΒΛΗΘΗΚΕ.`
                      }
                    >
                      <span className="shrink-0">
                        {isSubmitted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-400" />
                        )}
                      </span>
                      <span className="font-bold">{station.code}</span>
                      {station.label && (
                        <span className="text-[10px] font-sans text-slate-300 max-w-[90px] truncate">
                          {station.label}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
