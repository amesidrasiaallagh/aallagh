import React, { useState, useEffect } from 'react';
import { useShift } from '../../context/ShiftContext';
import {
  ALL_A_KENTRO_STATIONS,
  ALL_B_KENTRO_STATIONS,
  A_SERIES_ROWS,
  B_SERIES_ROWS,
  SPECIAL_A_STATIONS,
  DEFAULT_AKINHTA,
  ALL_PRECONFIGURED_AKINHTA,
} from '../../data/defaultData';
import {
  normalizeStationCode,
  isStationEqual,
  isKeyA,
  isKeyB,
} from '../../utils/textUtils';
import { Radio, Plus, Check, X, Sparkles } from 'lucide-react';

interface StationManagerModalProps {
  onClose: () => void;
}

export const StationManagerModal: React.FC<StationManagerModalProps> = ({ onClose }) => {
  const { shift, updateStationRoster } = useShift();
  const [activeCenterTab, setActiveCenterTab] = useState<'A' | 'B' | 'E' | 'AKINHTA'>('A');
  const [stationSeriesFilter, setStationSeriesFilter] = useState<'A' | 'B'>('A');
  const [customStationCode, setCustomStationCode] = useState('');
  const [customCrewCount, setCustomCrewCount] = useState(2);

  const [currentA, setCurrentA] = useState<string[]>([...(shift.stations?.aKentros || []).map(normalizeStationCode)]);
  const [currentB, setCurrentB] = useState<string[]>([...(shift.stations?.bKentros || []).map(normalizeStationCode)]);
  const [currentE, setCurrentE] = useState<string[]>([...(shift.stations?.eKentros || []).map(normalizeStationCode)]);
  const [currentAkinhta, setCurrentAkinhta] = useState([
    ...(shift.stations?.akinhta || []).map(a => ({ ...a, code: normalizeStationCode(a.code) })),
  ]);

  // Keyboard navigation for Series A and B
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }
      if (isKeyA(e)) {
        setStationSeriesFilter('A');
      } else if (isKeyB(e)) {
        setStationSeriesFilter('B');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleStationInCurrentCenter = (code: string) => {
    const clean = normalizeStationCode(code);
    if (!clean) return;

    if (activeCenterTab === 'A') {
      if (currentA.some(c => isStationEqual(c, clean))) {
        setCurrentA(currentA.filter(c => !isStationEqual(c, clean)));
      } else {
        setCurrentB(currentB.filter(c => !isStationEqual(c, clean)));
        setCurrentE(currentE.filter(c => !isStationEqual(c, clean)));
        setCurrentAkinhta(currentAkinhta.filter(a => !isStationEqual(a.code, clean)));
        setCurrentA([...currentA, clean]);
      }
    } else if (activeCenterTab === 'B') {
      if (currentB.some(c => isStationEqual(c, clean))) {
        setCurrentB(currentB.filter(c => !isStationEqual(c, clean)));
      } else {
        setCurrentA(currentA.filter(c => !isStationEqual(c, clean)));
        setCurrentE(currentE.filter(c => !isStationEqual(c, clean)));
        setCurrentAkinhta(currentAkinhta.filter(a => !isStationEqual(a.code, clean)));
        setCurrentB([...currentB, clean]);
      }
    } else if (activeCenterTab === 'E') {
      if (currentE.some(c => isStationEqual(c, clean))) {
        setCurrentE(currentE.filter(c => !isStationEqual(c, clean)));
      } else {
        setCurrentA(currentA.filter(c => !isStationEqual(c, clean)));
        setCurrentB(currentB.filter(c => !isStationEqual(c, clean)));
        setCurrentAkinhta(currentAkinhta.filter(a => !isStationEqual(a.code, clean)));
        setCurrentE([...currentE, clean]);
      }
    }
  };

  const toggleAkinhto = (item: { code: string; label: string; crewCount?: number }) => {
    const normCode = normalizeStationCode(item.code);
    if (currentAkinhta.some(a => isStationEqual(a.code, normCode) || a.label === item.label)) {
      setCurrentAkinhta(currentAkinhta.filter(a => !isStationEqual(a.code, normCode) && a.label !== item.label));
    } else {
      setCurrentA(currentA.filter(c => !isStationEqual(c, normCode)));
      setCurrentB(currentB.filter(c => !isStationEqual(c, normCode)));
      setCurrentE(currentE.filter(c => !isStationEqual(c, normCode)));
      setCurrentAkinhta([...currentAkinhta, { code: normCode, label: item.label, crewCount: 2 }]);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = normalizeStationCode(customStationCode);
    if (!cleanCode) return;

    if (activeCenterTab === 'A') {
      toggleStationInCurrentCenter(cleanCode);
    } else if (activeCenterTab === 'B') {
      toggleStationInCurrentCenter(cleanCode);
    } else if (activeCenterTab === 'E') {
      toggleStationInCurrentCenter(cleanCode);
    } else {
      if (!currentAkinhta.some(a => isStationEqual(a.code, cleanCode))) {
        setCurrentA(currentA.filter(c => !isStationEqual(c, cleanCode)));
        setCurrentB(currentB.filter(c => !isStationEqual(c, cleanCode)));
        setCurrentE(currentE.filter(c => !isStationEqual(c, cleanCode)));
        setCurrentAkinhta([
          ...currentAkinhta,
          { code: cleanCode, label: `Στόχος ${cleanCode}`, crewCount: customCrewCount },
        ]);
      }
    }
    setCustomStationCode('');
  };

  const handleSave = () => {
    if (updateStationRoster) {
      updateStationRoster({
        aKentros: currentA.map(normalizeStationCode),
        bKentros: currentB.map(normalizeStationCode),
        eKentros: currentE.map(normalizeStationCode),
        akinhta: currentAkinhta.map(a => ({ ...a, code: normalizeStationCode(a.code) })),
      });
    }
    onClose();
  };

  const getCustomStationsInCenter = (tab: 'A' | 'B' | 'E') => {
    const list = tab === 'A' ? currentA : tab === 'B' ? currentB : currentE;
    return list.filter(code => {
      const isStdA = ALL_A_KENTRO_STATIONS.some(s => isStationEqual(s, code));
      const isStdB = ALL_B_KENTRO_STATIONS.some(s => isStationEqual(s, code));
      const isSpec = SPECIAL_A_STATIONS.some(s => isStationEqual(s, code));
      return !isStdA && !isStdB && !isSpec;
    });
  };

  const renderStationButton = (code: string) => {
    const norm = normalizeStationCode(code);
    let isSelected = false;
    if (activeCenterTab === 'A') isSelected = currentA.some(c => isStationEqual(c, norm));
    else if (activeCenterTab === 'B') isSelected = currentB.some(c => isStationEqual(c, norm));
    else if (activeCenterTab === 'E') isSelected = currentE.some(c => isStationEqual(c, norm));

    const isUsedInA = currentA.some(c => isStationEqual(c, norm));
    const isUsedInB = currentB.some(c => isStationEqual(c, norm));
    const isUsedInE = currentE.some(c => isStationEqual(c, norm));
    const isUsedInAkinhta = currentAkinhta.some(a => isStationEqual(a.code, norm));

    let activeBg = 'bg-blue-600 border-blue-400 text-white shadow-md';
    if (activeCenterTab === 'B') activeBg = 'bg-emerald-600 border-emerald-400 text-white shadow-md';
    if (activeCenterTab === 'E') activeBg = 'bg-purple-600 border-purple-400 text-white shadow-md';

    return (
      <button
        key={`mgr_${activeCenterTab}_${code}`}
        type="button"
        onClick={() => toggleStationInCurrentCenter(code)}
        className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
          isSelected
            ? activeBg
            : isUsedInA && activeCenterTab !== 'A'
            ? 'bg-blue-950/30 border-blue-500/20 text-blue-300'
            : isUsedInB && activeCenterTab !== 'B'
            ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-300'
            : isUsedInE && activeCenterTab !== 'E'
            ? 'bg-purple-950/30 border-purple-500/20 text-purple-300'
            : isUsedInAkinhta
            ? 'bg-amber-950/30 border-amber-500/20 text-amber-300'
            : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/10'
        }`}
      >
        <span className="font-black">{code}</span>
        <span className="text-[10px] font-sans">
          {isSelected
            ? 'Επιλεγμένος'
            : isUsedInA && activeCenterTab !== 'A'
            ? '(σε Α\')'
            : isUsedInB && activeCenterTab !== 'B'
            ? '(σε Β\')'
            : isUsedInE && activeCenterTab !== 'E'
            ? '(σε Ε\')'
            : isUsedInAkinhta
            ? '(Ακίνητος)'
            : '+ Προσθήκη'}
        </span>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
      <div className="bg-slate-900/95 border border-white/20 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400 shadow-md">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                ΔΙΑΧΕΙΡΙΣΗ ΣΤΑΘΜΩΝ ΒΑΡΔΙΑΣ
              </h2>
              <p className="text-xs text-slate-400">
                Επιλογή και τροποποίηση ενεργών σταθμών ανά Κέντρο
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition font-bold cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Center Tabs */}
        <div className="bg-slate-950/60 p-3 border-b border-white/10 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center bg-slate-900/80 p-1 rounded-2xl border border-white/10 flex-wrap gap-1">
            <button
              onClick={() => setActiveCenterTab('A')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeCenterTab === 'A'
                  ? 'bg-blue-600 text-white shadow-md border border-blue-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Α' Κέντρο</span>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[10px] font-mono">
                {currentA.length}
              </span>
            </button>
            <button
              onClick={() => setActiveCenterTab('B')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeCenterTab === 'B'
                  ? 'bg-emerald-600 text-white shadow-md border border-emerald-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Β' Κέντρο</span>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[10px] font-mono">
                {currentB.length}
              </span>
            </button>
            <button
              onClick={() => setActiveCenterTab('E')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeCenterTab === 'E'
                  ? 'bg-purple-600 text-white shadow-md border border-purple-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Ε' Κέντρο</span>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[10px] font-mono">
                {currentE.length}
              </span>
            </button>
            <button
              onClick={() => setActiveCenterTab('AKINHTA')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeCenterTab === 'AKINHTA'
                  ? 'bg-amber-600 text-white shadow-md border border-amber-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Ακίνητοι</span>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[10px] font-mono">
                {currentAkinhta.length}
              </span>
            </button>
          </div>

          {/* Custom Addition */}
          <form onSubmit={handleAddCustom} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Νέος σταθμός..."
              value={customStationCode}
              onChange={e => setCustomStationCode(e.target.value)}
              className="px-3 py-1.5 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-bold text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-hidden"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-md border border-blue-400/30 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Προσθήκη</span>
            </button>
          </form>
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {activeCenterTab !== 'AKINHTA' ? (
            <div className="space-y-4">
              {/* Context Guidance */}
              <div className="px-3.5 py-2 bg-slate-900/80 border border-white/10 rounded-xl text-xs flex items-center justify-between gap-2">
                <span className="text-slate-300">
                  {activeCenterTab === 'A' && "Επιλογή σταθμών για το Α' Κέντρο (Σταθμοί Α ή Β)."}
                  {activeCenterTab === 'B' && "Επιλογή σταθμών για το Β' Κέντρο (Σταθμοί Β ή Α)."}
                  {activeCenterTab === 'E' && "Επιλογή σταθμών για το Ε' Κέντρο (Σταθμοί Α ή Β)."}
                </span>
                <span className="text-[11px] font-mono text-slate-400 font-bold shrink-0">
                  {activeCenterTab === 'A' && `Επιλεγμένοι: ${currentA.length}`}
                  {activeCenterTab === 'B' && `Επιλεγμένοι: ${currentB.length}`}
                  {activeCenterTab === 'E' && `Επιλεγμένοι: ${currentE.length}`}
                </span>
              </div>

              <div className="bg-slate-950/60 p-1 rounded-2xl border border-white/10 flex items-center gap-1">
                <span className="text-xs text-slate-400 font-semibold px-3">Σταθμοί:</span>
                <button
                  type="button"
                  onClick={() => setStationSeriesFilter('A')}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    stationSeriesFilter === 'A'
                      ? activeCenterTab === 'B'
                        ? 'bg-emerald-600 text-white shadow-md'
                        : activeCenterTab === 'E'
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Σταθμοί Α
                </button>
                <button
                  type="button"
                  onClick={() => setStationSeriesFilter('B')}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    stationSeriesFilter === 'B'
                      ? activeCenterTab === 'B'
                        ? 'bg-emerald-600 text-white shadow-md'
                        : activeCenterTab === 'E'
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Σταθμοί Β
                </button>
              </div>

              {stationSeriesFilter === 'A' ? (
                <div className="space-y-3">
                  {/* Special Stations - ONLY in A' Kentro */}
                  {activeCenterTab === 'A' && (
                    <div className="bg-amber-500/10 border border-amber-400/30 rounded-2xl p-3 space-y-1.5">
                      <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5 uppercase">
                        <Sparkles className="w-3.5 h-3.5" />
                        ΕΙΔΙΚΟΙ ΣΤΑΘΜΟΙ
                      </span>
                      <div className="grid grid-cols-3 gap-2 max-w-md">
                        {SPECIAL_A_STATIONS.map(code => renderStationButton(code))}
                      </div>
                    </div>
                  )}

                  {/* All A Stations: only the station boxes */}
                  <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-3">
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 sm:gap-2">
                      {A_SERIES_ROWS.flatMap(row => row.stations).map(code => renderStationButton(code))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-3">
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 sm:gap-2">
                    {B_SERIES_ROWS.flatMap(row => row.stations).map(code => renderStationButton(code))}
                  </div>
                </div>
              )}
              {/* Discreet Custom Station Input Panel for the active Center */}
              <div className={`p-3.5 bg-slate-950/80 border rounded-2xl space-y-2.5 ${
                activeCenterTab === 'A'
                  ? 'border-blue-400/30'
                  : activeCenterTab === 'B'
                  ? 'border-emerald-400/30'
                  : 'border-purple-400/30'
              }`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold flex items-center gap-1.5 ${
                    activeCenterTab === 'A'
                      ? 'text-blue-300'
                      : activeCenterTab === 'B'
                      ? 'text-emerald-300'
                      : 'text-purple-300'
                  }`}>
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      Προσθήκη Έκτακτου / Ειδικού Σταθμού {activeCenterTab}' Κέντρου (π.χ. {activeCenterTab} 3-8, {activeCenterTab === 'A' ? 'Β 1-9' : 'Α 1-9'})
                    </span>
                  </span>
                  <span className="text-[10px] text-slate-400">Πληκτρολογήστε κωδικό</span>
                </div>
                <form onSubmit={handleAddCustom} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={`π.χ. ${activeCenterTab} 3-8`}
                    value={customStationCode}
                    onChange={e => setCustomStationCode(e.target.value.toUpperCase())}
                    className={`flex-1 px-3 py-1.5 bg-slate-900 border border-white/20 rounded-xl text-xs font-mono font-bold text-white placeholder:text-slate-600 focus:outline-hidden ${
                      activeCenterTab === 'A'
                        ? 'focus:border-blue-400'
                        : activeCenterTab === 'B'
                        ? 'focus:border-emerald-400'
                        : 'focus:border-purple-400'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={!customStationCode.trim()}
                    className={`px-4 py-1.5 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 shrink-0 ${
                      activeCenterTab === 'A'
                        ? 'bg-blue-600 hover:bg-blue-500'
                        : activeCenterTab === 'B'
                        ? 'bg-emerald-600 hover:bg-emerald-500'
                        : 'bg-purple-600 hover:bg-purple-500'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Προσθήκη</span>
                  </button>
                </form>

                {getCustomStationsInCenter(activeCenterTab).length > 0 && (
                  <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10.5px] text-slate-400 mr-1">Έκτακτοι Σταθμοί {activeCenterTab}' Κέντρου:</span>
                    {getCustomStationsInCenter(activeCenterTab).map(code => (
                      <span
                        key={code}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-xs font-bold ${
                          activeCenterTab === 'A'
                            ? 'bg-blue-500/20 border-blue-400/40 text-blue-200'
                            : activeCenterTab === 'B'
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                            : 'bg-purple-500/20 border-purple-400/40 text-purple-200'
                        }`}
                      >
                        <span>{code}</span>
                        <button
                          type="button"
                          onClick={() => toggleStationInCurrentCenter(code)}
                          className="text-slate-300 hover:text-red-300 p-0.5 hover:bg-red-500/20 rounded transition cursor-pointer"
                          title={`Αφαίρεση σταθμού ${code}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-xs text-slate-400 pb-2 border-b border-white/10">
                Επιλέξτε τους σταθερούς στόχους της βάρδιας (Πρεσβείες, Ασύρματος 100):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ALL_PRECONFIGURED_AKINHTA.map(targetItem => {
                  const isSelected = currentAkinhta.some(
                    a => a.code === targetItem.code || a.label === targetItem.label
                  );
                  return (
                    <div
                      key={`${targetItem.code}_${targetItem.label}`}
                      onClick={() => toggleAkinhto(targetItem)}
                      className={`p-4 rounded-2xl border cursor-pointer transition flex items-start justify-between gap-3 ${
                        isSelected
                          ? 'bg-amber-600/25 border-amber-400/40 text-white shadow-md'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-mono font-bold text-xs">
                            {targetItem.code || 'ΑΝΕΥ'}
                          </span>
                          <span className="text-xs font-bold text-white">{targetItem.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">Πλήρωμα: 2 άτομα</p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-lg flex items-center justify-center border ${
                          isSelected
                            ? 'bg-amber-500 border-amber-400 text-slate-950 font-bold'
                            : 'border-white/20 bg-slate-950/40'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-black" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 px-6 py-4 border-t border-white/10 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Σύνολο Επιλεγμένων: <span className="text-white font-bold">{currentA.length + currentB.length + currentE.length + currentAkinhta.length}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white/10 hover:bg-white/15 text-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Ακύρωση
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-blue-900/40 border border-blue-400/30 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Αποθήκευση Σταθμών</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
