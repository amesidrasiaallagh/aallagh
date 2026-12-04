import React, { useState, useEffect } from 'react';
import { useShift } from '../../context/ShiftContext';
import { PatrolPerformance } from '../../types';
import { isStationEqual, isKeyA, isKeyB, normalizeStationCode } from '../../utils/textUtils';
import {
  Table,
  CheckCircle2,
  AlertCircle,
  Save,
  Clock,
  Shield,
  FileSpreadsheet,
  Download,
  Filter,
} from 'lucide-react';

export const PerformanceGrid: React.FC = () => {
  const { shift, updatePerformance } = useShift();
  const [selectedCenter, setSelectedCenter] = useState<'ALL' | 'A' | 'B' | 'E' | 'AKINHTA'>('ALL');
  const [editingCell, setEditingCell] = useState<{ stationCode: string; field: keyof PatrolPerformance } | null>(null);

  // Keyboard shortcut listener to toggle Center A / B with Greek or English keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (isKeyA(e)) {
        setSelectedCenter('A');
      } else if (isKeyB(e)) {
        setSelectedCenter('B');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Safe lookup for station performance regardless of Greek or Latin character encoding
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

  // Group stations
  const aStations = shift.stations?.aKentros || [];
  const bStations = shift.stations?.bKentros || [];
  const eStations = shift.stations?.eKentros || [];
  const akinhtaStations = (shift.stations?.akinhta || []).map(a => a.code);

  const allStations = [
    ...aStations.map(c => ({ code: c, center: 'A' })),
    ...bStations.map(c => ({ code: c, center: 'B' })),
    ...eStations.map(c => ({ code: c, center: 'E' })),
    ...akinhtaStations.map(c => ({ code: c, center: 'AKINHTA' })),
  ];

  const filteredStations = allStations.filter(s => {
    if (selectedCenter === 'ALL') return true;
    return s.center === selectedCenter;
  });

  const handleCellChange = async (stationCode: string, field: keyof PatrolPerformance, value: number) => {
    await updatePerformance(stationCode, { [field]: Math.max(0, value) });
  };

  // Calculate Totals across all stations
  const totals = allStations.reduce(
    (acc, s) => {
      const p = getPerf(s.code, s.center);
      acc.smataKentrou += p.smataKentrou || 0;
      acc.elegxoiOximaton += p.elegxoiOximaton || 0;
      acc.elegxoiAtomonImedapoi += p.elegxoiAtomonImedapoi || 0;
      acc.elegxoiAtomonAllodapoi += p.elegxoiAtomonAllodapoi || 0;
      acc.prosagogesImedapoi += p.prosagogesImedapoi || 0;
      acc.prosagogesAllodapoi += p.prosagogesAllodapoi || 0;
      acc.minyseisGenika += p.minyseisGenika || 0;
      acc.troxPointSystem += p.troxPointSystem || 0;
      acc.troxLoipesKliseis += p.troxLoipesKliseis || 0;
      acc.troxStathmefseis += p.troxStathmefseis || 0;
      acc.troxMynyseisKOK += p.troxMynyseisKOK || 0;
      acc.anevreseisAftokinita += p.anevreseisAftokinita || 0;
      acc.anevreseisDikyKla += p.anevreseisDikyKla || 0;
      return acc;
    },
    {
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
      anevreseisAftokinita: 0,
      anevreseisDikyKla: 0,
    }
  );

  return (
    <div className="space-y-4">
      {/* Top Filter and Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-3 rounded-2xl border border-white/10">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-bold text-white uppercase">Φίλτρο Κέντρου:</span>
          <div className="flex items-center gap-1">
            {(['ALL', 'A', 'B', 'E', 'AKINHTA'] as const).map(c => {
              const isSelected = selectedCenter === c;
              let activeColorClass = 'bg-blue-600 text-white shadow-xs';
              if (isSelected) {
                if (c === 'A') activeColorClass = 'bg-blue-600 text-white shadow-xs border border-blue-400/40';
                else if (c === 'B') activeColorClass = 'bg-emerald-600 text-white shadow-xs border border-emerald-400/40';
                else if (c === 'E') activeColorClass = 'bg-purple-600 text-white shadow-xs border border-purple-400/40';
                else if (c === 'AKINHTA') activeColorClass = 'bg-amber-600 text-white shadow-xs border border-amber-400/40';
                else activeColorClass = 'bg-slate-700 text-white shadow-xs border border-white/20';
              }

              return (
                <button
                  key={c}
                  onClick={() => setSelectedCenter(c)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    isSelected
                      ? activeColorClass
                      : 'bg-slate-950/60 text-slate-400 hover:text-white'
                  }`}
                >
                  {c === 'ALL'
                    ? 'Όλα τα Κέντρα'
                    : c === 'AKINHTA'
                    ? 'Ακίνητοι'
                    : c === 'E'
                    ? 'Σταθμοί Ε΄'
                    : `Κέντρο ${c}'`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          Σύνολο Σταθμών: <strong className="text-white">{filteredStations.length}</strong> | 
          Υποβλήθηκαν: <strong className="text-emerald-400">{filteredStations.filter(s => getPerf(s.code, s.center).submitted).length}</strong>
        </div>
      </div>

      {/* Main Spreadsheet Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-white/10 overflow-hidden shadow-2xl backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse font-sans">
            <thead>
              <tr className="bg-slate-950 text-slate-300 font-bold border-b border-white/10 text-[11px] uppercase tracking-wider">
                <th className="p-3 sticky left-0 bg-slate-950 z-10">Σταθμός</th>
                <th className="p-3 text-center">Κατάσταση</th>
                <th className="p-3 text-center bg-blue-950/30">Σήματα</th>
                <th className="p-3 text-center bg-blue-950/30">Έλεγχοι Οχ.</th>
                <th className="p-3 text-center bg-blue-950/20">Ελ. Ημεδ.</th>
                <th className="p-3 text-center bg-blue-950/20">Ελ. Αλλοδ.</th>
                <th className="p-3 text-center bg-amber-950/30">Προσ. Ημεδ.</th>
                <th className="p-3 text-center bg-amber-950/30">Προσ. Αλλοδ.</th>
                <th className="p-3 text-center bg-purple-950/30">Μηνύσεις</th>
                <th className="p-3 text-center bg-sky-950/30">P.S.</th>
                <th className="p-3 text-center bg-sky-950/30">Λοιπές</th>
                <th className="p-3 text-center bg-sky-950/30">Σταθμεύσεις</th>
                <th className="p-3 text-center bg-sky-950/30">Μην. ΚΟΚ</th>
                <th className="p-3 text-center bg-emerald-950/30">Αυτοκίνητα</th>
                <th className="p-3 text-center bg-emerald-950/30">Δίκυκλα</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {filteredStations.map(({ code, center }) => {
                const perf = getPerf(code, center);

                return (
                  <tr key={code} className="hover:bg-white/5 transition">
                    {/* Station Code */}
                    <td className="p-3 font-black text-white sticky left-0 bg-slate-900 z-10 border-r border-white/5">
                      <div className="flex items-center gap-2">
                        <span>{code}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                            center === 'A'
                              ? 'bg-blue-500/15 text-blue-300 border-blue-400/30'
                              : center === 'B'
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                              : center === 'E'
                              ? 'bg-purple-500/15 text-purple-300 border-purple-400/30'
                              : 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                          }`}
                        >
                          {center === 'AKINHTA' ? 'Ακίν.' : `Κεντρ. ${center}`}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="p-3 text-center">
                      {perf.submitted ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          Υπεβλήθη
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">Εκκρεμεί</span>
                      )}
                    </td>

                    {/* Cells */}
                    <td className="p-2 text-center bg-blue-950/10">
                      <input
                        type="number"
                        min="0"
                        value={perf.smataKentrou || 0}
                        onChange={e => handleCellChange(code, 'smataKentrou', parseInt(e.target.value) || 0)}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center bg-blue-950/10">
                      <input
                        type="number"
                        min="0"
                        value={perf.elegxoiOximaton || 0}
                        onChange={e => handleCellChange(code, 'elegxoiOximaton', parseInt(e.target.value) || 0)}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center">
                      <input
                        type="number"
                        min={perf.prosagogesImedapoi || 0}
                        value={perf.elegxoiAtomonImedapoi || 0}
                        onChange={e => handleCellChange(code, 'elegxoiAtomonImedapoi', Math.max(perf.prosagogesImedapoi || 0, parseInt(e.target.value) || 0))}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center">
                      <input
                        type="number"
                        min={perf.prosagogesAllodapoi || 0}
                        value={perf.elegxoiAtomonAllodapoi || 0}
                        onChange={e => handleCellChange(code, 'elegxoiAtomonAllodapoi', Math.max(perf.prosagogesAllodapoi || 0, parseInt(e.target.value) || 0))}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center bg-amber-950/20">
                      <span className="font-black text-amber-200">{perf.prosagogesImedapoi || 0}</span>
                    </td>

                    <td className="p-2 text-center bg-amber-950/20">
                      <span className="font-black text-amber-200">{perf.prosagogesAllodapoi || 0}</span>
                    </td>

                    <td className="p-2 text-center bg-purple-950/10">
                      <input
                        type="number"
                        min="0"
                        value={perf.minyseisGenika || 0}
                        onChange={e => handleCellChange(code, 'minyseisGenika', parseInt(e.target.value) || 0)}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center bg-sky-950/10">
                      <input
                        type="number"
                        min="0"
                        value={perf.troxPointSystem || 0}
                        onChange={e => handleCellChange(code, 'troxPointSystem', parseInt(e.target.value) || 0)}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center bg-sky-950/10">
                      <input
                        type="number"
                        min="0"
                        value={perf.troxLoipesKliseis || 0}
                        onChange={e => handleCellChange(code, 'troxLoipesKliseis', parseInt(e.target.value) || 0)}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center bg-sky-950/10">
                      <input
                        type="number"
                        min="0"
                        value={perf.troxStathmefseis || 0}
                        onChange={e => handleCellChange(code, 'troxStathmefseis', parseInt(e.target.value) || 0)}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center bg-sky-950/10">
                      <input
                        type="number"
                        min="0"
                        value={perf.troxMynyseisKOK || 0}
                        onChange={e => handleCellChange(code, 'troxMynyseisKOK', parseInt(e.target.value) || 0)}
                        className="w-14 text-center bg-slate-950/60 border border-white/10 rounded-md py-1 font-bold text-white focus:outline-hidden focus:border-blue-400"
                      />
                    </td>

                    <td className="p-2 text-center bg-emerald-950/20 font-black text-emerald-200">
                      {perf.anevreseisAftokinita || 0}
                    </td>

                    <td className="p-2 text-center bg-emerald-950/20 font-black text-emerald-200">
                      {perf.anevreseisDikyKla || 0}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Table Footer with TOTALS */}
            <tfoot>
              <tr className="bg-slate-950 font-black text-white text-xs border-t-2 border-white/20">
                <td className="p-3 sticky left-0 bg-slate-950 z-10">ΣΥΝΟΛΑ</td>
                <td className="p-3 text-center">-</td>
                <td className="p-3 text-center text-blue-300 font-mono">{totals.smataKentrou}</td>
                <td className="p-3 text-center text-blue-300 font-mono">{totals.elegxoiOximaton}</td>
                <td className="p-3 text-center text-blue-200 font-mono">{totals.elegxoiAtomonImedapoi}</td>
                <td className="p-3 text-center text-blue-200 font-mono">{totals.elegxoiAtomonAllodapoi}</td>
                <td className="p-3 text-center text-amber-300 font-mono">{totals.prosagogesImedapoi}</td>
                <td className="p-3 text-center text-amber-300 font-mono">{totals.prosagogesAllodapoi}</td>
                <td className="p-3 text-center text-purple-300 font-mono">{totals.minyseisGenika}</td>
                <td className="p-3 text-center text-sky-300 font-mono">{totals.troxPointSystem}</td>
                <td className="p-3 text-center text-sky-300 font-mono">{totals.troxLoipesKliseis}</td>
                <td className="p-3 text-center text-sky-300 font-mono">{totals.troxStathmefseis}</td>
                <td className="p-3 text-center text-sky-300 font-mono">{totals.troxMynyseisKOK}</td>
                <td className="p-3 text-center text-emerald-300 font-mono">{totals.anevreseisAftokinita}</td>
                <td className="p-3 text-center text-emerald-300 font-mono">{totals.anevreseisDikyKla}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
