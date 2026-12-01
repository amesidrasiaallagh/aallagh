import React, { useState, useMemo, useEffect } from 'react';
import { useShift } from '../../context/ShiftContext';
import { generateScheduleDutiesForYear, GREEK_MONTH_NAMES } from '../../data/scheduleHelper';
import { matchesSearch } from '../../utils/textUtils';
import {
  Calendar,
  Clock,
  Search,
  CheckCircle2,
  Lock,
  Plus,
  ChevronLeft,
  ChevronRight,
  Shield,
  Car,
  AlertCircle,
  X,
  Eye,
  SlidersHorizontal,
  Radio,
} from 'lucide-react';

interface CentralShiftMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRegisterShift?: () => void;
}

export const CentralShiftMenuModal: React.FC<CentralShiftMenuModalProps> = ({
  isOpen,
  onClose,
  onOpenRegisterShift,
}) => {
  const { shift, shiftsList, selectShift, globalLiveShiftId } = useShift();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'ACTIVE' | 'LOCKED' | 'UNREGISTERED'>('ALL');

  const initialYear = useMemo(() => {
    if (shift?.date) {
      const parts = shift.date.split('/');
      if (parts.length >= 3) {
        const y = parseInt(parts[2], 10);
        if (!isNaN(y) && y >= 2026) return y;
      }
    }
    return 2026;
  }, [shift?.date]);

  const [selectedYear, setSelectedYear] = useState<number>(initialYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(() => {
    if (initialYear === 2026) return 8; // September
    return -1; // All months for future years
  });

  // When modal opens, sync with active shift's year if needed
  useEffect(() => {
    if (isOpen && shift?.date) {
      const parts = shift.date.split('/');
      if (parts.length >= 3) {
        const y = parseInt(parts[2], 10);
        if (!isNaN(y) && y >= 2026 && y !== selectedYear) {
          setSelectedYear(y);
        }
      }
    }
  }, [isOpen, shift?.date]);

  // Available months depending on the selected year
  const availableMonths = useMemo(() => {
    const allMonths = GREEK_MONTH_NAMES.map((name, index) => ({ index, name }));
    if (selectedYear === 2026) {
      return allMonths.filter(m => m.index >= 8); // September to December
    }
    return allMonths; // All 12 months for 2027 and onwards
  }, [selectedYear]);

  // Dynamically generate all 4-day rotation duties for the selectedYear (works for 2026, 2027, 2028, 2030, 2050...)
  const yearDuties = useMemo(() => {
    return generateScheduleDutiesForYear(selectedYear);
  }, [selectedYear]);

  // Merge generated duties with recorded shifts in shiftsList
  const mergedDuties = useMemo(() => {
    const listMap = new Map<string, any>(shiftsList.map(s => [s.id, s]));

    return yearDuties.map(duty => {
      const existing = listMap.get(duty.id);
      if (existing) {
        return {
          ...duty,
          status: existing.status,
          isLocked: existing.isLocked,
          isRegistered: existing.isRegistered,
          stats: existing.stats,
        };
      }
      // Fallback status
      const isPast = duty.startDateIso < '2026-09-05';
      return {
        ...duty,
        status: isPast ? 'LOCKED' : 'UNREGISTERED',
        isLocked: isPast,
        isRegistered: isPast,
        stats: {
          totalProsagoges: 0,
          totalAutofora: 0,
          totalVehicles: 0,
          totalStations: 0,
        },
      };
    });
  }, [yearDuties, shiftsList]);

  // Counts for the active year's duties
  const statusCounts = useMemo(() => {
    let active = 0;
    let locked = 0;
    let unregistered = 0;
    mergedDuties.forEach(d => {
      if (d.status === 'ACTIVE') active++;
      else if (d.isLocked || d.status === 'LOCKED') locked++;
      else unregistered++;
    });
    return { active, locked, unregistered };
  }, [mergedDuties]);

  // Filtered duties
  const filteredDuties = useMemo(() => {
    return mergedDuties.filter(item => {
      const [, mStr] = item.startDateIso.split('-');
      const itemMonth = parseInt(mStr, 10) - 1;

      // Month filter
      if (selectedMonth !== -1 && itemMonth !== selectedMonth) return false;

      // Search filter
      if (searchQuery.trim()) {
        const matchesDate = matchesSearch(item.date, searchQuery);
        const matchesName = matchesSearch(item.shiftName, searchQuery);
        const matchesType = matchesSearch(item.shiftType, searchQuery);
        if (!matchesDate && !matchesName && !matchesType) return false;
      }

      // Status filter
      if (filterType === 'ACTIVE') {
        return item.status === 'ACTIVE';
      }
      if (filterType === 'LOCKED') {
        return item.isLocked || item.status === 'LOCKED';
      }
      if (filterType === 'UNREGISTERED') {
        return !item.isRegistered || item.status === 'UNREGISTERED';
      }

      return true;
    });
  }, [mergedDuties, selectedMonth, searchQuery, filterType]);

  // Quick year buttons
  const yearOptions = useMemo(() => {
    const base = [2026, 2027, 2028, 2029, 2030];
    if (!base.includes(selectedYear)) {
      base.push(selectedYear);
      base.sort((a, b) => a - b);
    }
    return base;
  }, [selectedYear]);

  if (!isOpen) return null;

  const handleSelectShift = async (id: string, makeLive = false) => {
    await selectShift(id, makeLive);
    onClose();
  };

  const getShiftColor = (type: string) => {
    switch (type) {
      case 'MORNING':
        return 'border-amber-400/40 bg-amber-500/10 text-amber-200';
      case 'AFTERNOON':
        return 'border-sky-400/40 bg-sky-500/10 text-sky-200';
      case 'NIGHT':
      case 'NIGHT_1':
      case 'NIGHT_2':
        return 'border-purple-400/40 bg-purple-500/10 text-purple-200';
      default:
        return 'border-slate-500/40 bg-slate-800/40 text-slate-300';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-blue-500/40 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                ΚΕΝΤΡΙΚΟ ΜΕΝΟΥ ΒΑΡΔΙΩΝ
              </h2>
              <p className="text-xs text-blue-300">
                Α' Αλλαγή Περιπολικών • Έτος {selectedYear}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Filters */}
        <div className="p-4 bg-slate-900/80 border-b border-white/10 space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Αναζήτηση ημερομηνίας..."
                className="w-full bg-slate-950 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
              />
            </div>

            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto p-1 bg-slate-950 rounded-xl border border-white/10 text-xs">
              <button
                onClick={() => setFilterType('ALL')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  filterType === 'ALL'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Όλες ({yearDuties.length})
              </button>
              <button
                onClick={() => setFilterType('ACTIVE')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  filterType === 'ACTIVE'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Ενεργές ({statusCounts.active})
              </button>
              <button
                onClick={() => setFilterType('LOCKED')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  filterType === 'LOCKED'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Κλειδωμένες ({statusCounts.locked})
              </button>
              <button
                onClick={() => setFilterType('UNREGISTERED')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  filterType === 'UNREGISTERED'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Ακαταχώρητες ({statusCounts.unregistered})
              </button>
            </div>
          </div>

          {/* Year Switcher & Month Selector Pills (Supports any future year forever) */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {/* Year Navigation Bar */}
            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-xl border border-white/10 shrink-0">
              {/* Prev Year Button */}
              <button
                type="button"
                onClick={() => {
                  setSelectedYear(y => {
                    const nextY = Math.max(2026, y - 1);
                    if (nextY === 2026 && selectedMonth !== -1 && selectedMonth < 8) {
                      setSelectedMonth(8);
                    }
                    return nextY;
                  });
                }}
                disabled={selectedYear <= 2026}
                className={`p-1.5 rounded-lg transition ${
                  selectedYear <= 2026
                    ? 'text-slate-600 cursor-not-allowed opacity-30'
                    : 'text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer'
                }`}
                title={selectedYear <= 2026 ? 'Δεν υπάρχουν παλαιότερα έτη' : 'Προηγούμενο Έτος'}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {/* Quick Year Tabs */}
              {yearOptions.map(y => (
                <button
                  key={y}
                  type="button"
                  onClick={() => {
                    setSelectedYear(y);
                    if (y === 2026 && selectedMonth !== -1 && selectedMonth < 8) {
                      setSelectedMonth(8);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black transition cursor-pointer ${
                    selectedYear === y
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {y}
                </button>
              ))}

              {/* Direct Year Dropdown for any future year up to 2050+ */}
              <select
                value={selectedYear}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!isNaN(val) && val >= 2026) {
                    setSelectedYear(val);
                    if (val === 2026 && selectedMonth !== -1 && selectedMonth < 8) {
                      setSelectedMonth(8);
                    }
                  }
                }}
                className="bg-slate-900 text-blue-300 font-mono text-xs font-bold px-1.5 py-1 rounded-lg border border-white/15 hover:border-blue-400 focus:outline-none cursor-pointer"
                title="Επιλογή οποιουδήποτε έτους στο μέλλον"
              >
                {Array.from({ length: 25 }, (_, idx) => 2026 + idx).map(yr => (
                  <option key={yr} value={yr} className="bg-slate-900 text-white">
                    {yr}
                  </option>
                ))}
              </select>

              {/* Next Year Button */}
              <button
                type="button"
                onClick={() => {
                  setSelectedYear(y => y + 1);
                }}
                className="p-1.5 rounded-lg transition text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                title="Επόμενο Έτος (χωρίς όριο)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Month Selector Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar flex-1">
              <button
                type="button"
                onClick={() => setSelectedMonth(-1)}
                className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedMonth === -1
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {selectedYear === 2026 ? 'Όλο το 2026 (Σεπ - Δεκ)' : `Όλο το ${selectedYear}`}
              </button>
              {availableMonths.map(m => (
                <button
                  key={m.index}
                  type="button"
                  onClick={() => setSelectedMonth(m.index)}
                  className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition cursor-pointer ${
                    selectedMonth === m.index
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Shift Cards Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          {filteredDuties.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Calendar className="w-8 h-8 mx-auto text-slate-500 opacity-50" />
              <p className="text-sm font-semibold">Δεν βρέθηκαν βάρδιες με τα κριτήρια που επιλέξατε.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredDuties.map(item => {
                const isSelected = item.id === shift.id;
                const isLive = item.id === globalLiveShiftId;
                const isLocked = item.isLocked || item.status === 'LOCKED';
                const isUnregistered = !item.isRegistered || item.status === 'UNREGISTERED';

                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectShift(item.id, false)}
                    className={`p-3.5 rounded-2xl border transition duration-200 cursor-pointer flex flex-col justify-between gap-2.5 relative group ${
                      isLive
                        ? 'bg-emerald-950/40 border-emerald-400/80 shadow-lg shadow-emerald-950/50 ring-2 ring-emerald-400/30'
                        : isSelected
                        ? 'bg-blue-950/60 border-blue-400 shadow-lg shadow-blue-950/50 ring-2 ring-blue-400/40'
                        : 'bg-slate-950/60 border-white/10 hover:border-white/30 hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black font-mono text-white tracking-wide">
                            {item.date}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold border font-mono ${getShiftColor(item.shiftType)}`}>
                            {item.timeRange}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 font-medium block mt-0.5">
                          {item.shiftName || item.shiftType}
                        </span>
                      </div>

                      {/* Status Badges */}
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {isLive && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/25 text-emerald-300 border border-emerald-400/60 text-[10px] font-black font-mono shadow-xs animate-pulse">
                            <Radio className="w-3 h-3 text-emerald-400" />
                            LIVE
                          </span>
                        )}
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-black font-mono">
                            <Lock className="w-3 h-3 text-red-400" />
                            ΚΛΕΙΔΩΜΕΝΗ
                          </span>
                        ) : isUnregistered ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-600/50 text-[10px] font-black font-mono">
                            ΑΚΑΤΑΧΩΡΙΤΗ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/40 text-[10px] font-black font-mono">
                            <CheckCircle2 className="w-3 h-3 text-blue-400" />
                            ΚΑΤΑΧΩΡΗΜΕΝΗ
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Stats & Actions Row */}
                    <div className="flex items-center justify-between border-t border-white/5 pt-2 text-[11px] text-slate-400">
                      <div className="flex items-center gap-2.5">
                        <span>
                          Προσ.: <strong className="text-slate-200">{item.stats?.totalProsagoges || 0}</strong>
                        </span>
                        <span>
                          Αυτόφ.: <strong className="text-slate-200">{item.stats?.totalAutofora || 0}</strong>
                        </span>
                        <span>
                          Σταθμοί: <strong className="text-slate-200">{item.stats?.totalStations || 0}</strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isLive ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectShift(item.id, false);
                            }}
                            className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] flex items-center gap-1 cursor-pointer transition active:scale-95 shadow-xs"
                            title="Άνοιγμα της τρέχουσας Live βάρδιας"
                          >
                            <Radio className="w-3 h-3 text-white" />
                            <span>Άνοιγμα Live</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectShift(item.id, true);
                              }}
                              className="px-2.5 py-1 rounded-xl bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-400/50 hover:border-emerald-500 font-black text-[11px] flex items-center gap-1 cursor-pointer transition active:scale-95 shadow-xs"
                              title="Ορισμός αυτής της βάρδιας ως τρέχουσα Live για όλα τα περιπολικά και τη γραμματεία"
                            >
                              <Radio className="w-3 h-3 text-emerald-400" />
                              <span>Ορισμός Live</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectShift(item.id, false);
                              }}
                              className="px-2 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 font-bold text-[11px] flex items-center gap-1 cursor-pointer transition active:scale-95"
                              title="Μόνο προβολή χωρίς αλλαγή της live βάρδιας στα περιπολικά"
                            >
                              <Eye className="w-3 h-3 text-slate-400" />
                              <span>Προβολή</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-white/10 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            Εμφάνιση <strong className="text-white">{filteredDuties.length}</strong> βαρδιών
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition cursor-pointer"
          >
            Κλείσιμο
          </button>
        </div>
      </div>
    </div>
  );
};
