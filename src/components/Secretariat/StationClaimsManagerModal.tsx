import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useShift } from '../../context/ShiftContext';
import { normalizeStationCode, isStationEqual } from '../../utils/textUtils';
import {
  Radio,
  X,
  Unlock,
  RefreshCw,
  CheckCircle2,
  Clock,
  Search,
  AlertTriangle,
  Zap,
} from 'lucide-react';

interface StationClaimsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StationClaimsManagerModal: React.FC<StationClaimsManagerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    shift,
    stationClaims,
    releaseStationClaim,
    releaseAllStationClaims,
    refreshShift,
  } = useShift();

  const [filterTab, setFilterTab] = useState<'ALL' | 'CONNECTED_ONLY' | 'A' | 'B' | 'E' | 'AKINHTA'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isReleasingAll, setIsReleasingAll] = useState(false);
  const [releasingStation, setReleasingStation] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Helper to find claim for station
  const getStationClaim = (code: string) => {
    if (!stationClaims) return undefined;
    if (stationClaims[code]) return stationClaims[code];
    const key = Object.keys(stationClaims).find(k => isStationEqual(k, code));
    return key ? stationClaims[key] : undefined;
  };

  // Group stations by center
  const aStations = (shift.stations?.aKentros || []).map(normalizeStationCode).filter(Boolean);
  const bStations = (shift.stations?.bKentros || []).map(normalizeStationCode).filter(Boolean);
  const eStations = (shift.stations?.eKentros || []).map(normalizeStationCode).filter(Boolean);
  const akinhtaStations = (shift.stations?.akinhta || []).map(a => normalizeStationCode(a.code)).filter(Boolean);
  const claimCodes = Object.keys(stationClaims || {}).map(normalizeStationCode).filter(Boolean);
  const perfCodes = Object.keys(shift.performances || {}).map(normalizeStationCode).filter(Boolean);

  const allStations = Array.from(
    new Set([
      ...aStations,
      ...bStations,
      ...eStations,
      ...akinhtaStations,
      ...claimCodes,
      ...perfCodes,
    ])
  );

  const getStationCenter = (code: string): string => {
    if (aStations.some(c => isStationEqual(c, code))) return 'Κέντρο Α';
    if (bStations.some(c => isStationEqual(c, code))) return 'Κέντρο Β';
    if (eStations.some(c => isStationEqual(c, code))) return 'Κέντρο Ε';
    if (akinhtaStations.some(c => isStationEqual(c, code))) return 'Ακίνητος';
    return 'Σταθμός';
  };

  // Connected stations
  const connectedStations = allStations.filter(code => !!getStationClaim(code));

  // Filtered list
  const filteredStations = useMemo(() => {
    return allStations.filter(code => {
      const claim = getStationClaim(code);
      const isConnected = Boolean(claim);

      // Tab filter
      if (filterTab === 'CONNECTED_ONLY' && !isConnected) return false;
      if (filterTab === 'A' && !aStations.some(c => isStationEqual(c, code))) return false;
      if (filterTab === 'B' && !bStations.some(c => isStationEqual(c, code))) return false;
      if (filterTab === 'E' && !eStations.some(c => isStationEqual(c, code))) return false;
      if (filterTab === 'AKINHTA' && !akinhtaStations.some(c => isStationEqual(c, code))) return false;

      // Search filter
      if (searchTerm.trim()) {
        const cleanSearch = searchTerm.trim().toLowerCase();
        const center = getStationCenter(code).toLowerCase();
        return code.toLowerCase().includes(cleanSearch) || center.includes(cleanSearch);
      }

      return true;
    });
  }, [allStations, filterTab, searchTerm, stationClaims]);

  const handleReleaseSingle = async (code: string) => {
    setReleasingStation(code);
    setActionNotice(null);
    try {
      await releaseStationClaim(code, true);
      setActionNotice(`Ο σταθμός ${code} αποδεσμεύτηκε επιτυχώς!`);
      setTimeout(() => setActionNotice(null), 4000);
    } catch {
      setActionNotice(`Σφάλμα κατά την αποδέσμευση του ${code}.`);
    } finally {
      setReleasingStation(null);
    }
  };

  const handleReleaseAll = async () => {
    if (!window.confirm('Είστε σίγουροι ότι θέλετε να αποδεσμεύσετε ΟΛΟΥΣ τους συνδεδεμένους σταθμούς; Όλα τα περιπολικά θα είναι άμεσα ελεύθερα προς επιλογή.')) {
      return;
    }
    setIsReleasingAll(true);
    setActionNotice(null);
    try {
      await releaseAllStationClaims();
      setActionNotice('Όλοι οι σταθμοί αποδεσμεύτηκαν επιτυχώς!');
      setTimeout(() => setActionNotice(null), 4000);
    } catch {
      setActionNotice('Σφάλμα κατά την αποδέσμευση όλων των σταθμών.');
    } finally {
      setIsReleasingAll(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshShift();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const formatClaimTime = (timestamp?: number, claimedAt?: string) => {
    if (timestamp) {
      const d = new Date(timestamp);
      return d.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    if (claimedAt) {
      const d = new Date(claimedAt);
      return d.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    return 'Άγνωστη ώρα';
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-slate-900 border-2 border-blue-500/50 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-blue-950/70 to-slate-900 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300 shadow-inner shrink-0">
              <Radio className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                  ΔΙΑΧΕΙΡΙΣΗ ΣΥΝΔΕΣΕΩΝ ΣΤΑΘΜΩΝ
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-black border flex items-center gap-1.5 ${
                  connectedStations.length > 0
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${connectedStations.length > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                  {connectedStations.length} {connectedStations.length === 1 ? 'Συνδεδεμένος' : 'Συνδεδεμένοι'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 font-medium">
                Βάρδια: <strong className="text-amber-300 font-mono">{shift.date} ({shift.timeRange})</strong> • Άμεση αποδέσμευση περιπολικών από την Πύλη
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer border border-white/10"
            title="Κλείσιμο"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Notice Alert Banner */}
        {actionNotice && (
          <div className="mx-4 sm:mx-5 mt-4 p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-2 animate-fadeIn shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* PROMINENT LIVE CONNECTED STATIONS HIGHLIGHT SECTION (when any are connected) */}
        {connectedStations.length > 0 && (
          <div className="mx-4 sm:mx-5 mt-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-emerald-950/60 border-2 border-emerald-500/50 shadow-lg">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-400 animate-bounce" />
                <span>ΕΝΕΡΓΑ ΣΥΝΔΕΔΕΜΕΝΟΙ ΣΤΑΘΜΟΙ ΑΥΤΗ ΤΗ ΣΤΙΓΜΗ ({connectedStations.length})</span>
              </span>
              <span className="text-[11px] text-emerald-200/80 font-medium hidden sm:inline">
                Κάντε κλικ στο «Αποδέσμευση» για άμεση απελευθέρωση
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {connectedStations.map(code => {
                const claim = getStationClaim(code);
                const isThisReleasing = releasingStation === code;
                return (
                  <div
                    key={`quick-${code}`}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/60 shadow-md"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-mono font-black text-xs sm:text-sm text-white">
                      {code}
                    </span>
                    {claim && (
                      <span className="text-[10.5px] font-mono text-emerald-300 hidden md:inline">
                        ({formatClaimTime(claim.timestamp, claim.claimedAt)})
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleReleaseSingle(code)}
                      disabled={isThisReleasing || isReleasingAll}
                      className="ml-1 px-2 py-0.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      title={`Αποδέσμευση του ${code}`}
                    >
                      <Unlock className="w-3 h-3" />
                      <span>{isThisReleasing ? '...' : 'Αποδέσμευση'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Controls Strip: Search, Filter Tabs & Bulk Actions */}
        <div className="p-4 sm:p-5 pb-3 space-y-3 shrink-0 border-b border-white/5 bg-slate-900/60">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Αναζήτηση σταθμού (π.χ. Α 1-1, Β 2-3)..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-white/15 focus:border-blue-400 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Top Action Buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="h-9 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-white/10 cursor-pointer disabled:opacity-50"
                title="Ανανέωση λίστας συνδέσεων"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Ανανέωση</span>
              </button>

              {connectedStations.length > 0 && (
                <button
                  type="button"
                  onClick={handleReleaseAll}
                  disabled={isReleasingAll}
                  className="h-9 px-3.5 bg-red-600 hover:bg-red-500 active:scale-95 text-white rounded-xl text-xs font-black transition flex items-center gap-1.5 border border-red-400/50 shadow-lg shadow-red-950/60 cursor-pointer disabled:opacity-50"
                  title="Απελευθέρωση όλων των κατειλημμένων σταθμών"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Αποδέσμευση Όλων ({connectedStations.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-thin">
            <button
              onClick={() => setFilterTab('ALL')}
              className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
                filterTab === 'ALL'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50 border border-blue-400/40'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              Όλοι οι Σταθμοί ({allStations.length})
            </button>

            <button
              onClick={() => setFilterTab('CONNECTED_ONLY')}
              className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                filterTab === 'CONNECTED_ONLY'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50 border border-emerald-400/40'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${connectedStations.length > 0 ? 'bg-emerald-300' : 'bg-slate-500'}`} />
              <span>Μόνο Συνδεδεμένοι ({connectedStations.length})</span>
            </button>

            {aStations.length > 0 && (
              <button
                onClick={() => setFilterTab('A')}
                className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
                  filterTab === 'A'
                    ? 'bg-blue-600 text-white shadow-md border border-blue-400/40'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                Κέντρο Α' ({aStations.length})
              </button>
            )}

            {bStations.length > 0 && (
              <button
                onClick={() => setFilterTab('B')}
                className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
                  filterTab === 'B'
                    ? 'bg-blue-600 text-white shadow-md border border-blue-400/40'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                Κέντρο Β' ({bStations.length})
              </button>
            )}

            {eStations.length > 0 && (
              <button
                onClick={() => setFilterTab('E')}
                className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
                  filterTab === 'E'
                    ? 'bg-blue-600 text-white shadow-md border border-blue-400/40'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                Κέντρο Ε' ({eStations.length})
              </button>
            )}

            {akinhtaStations.length > 0 && (
              <button
                onClick={() => setFilterTab('AKINHTA')}
                className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
                  filterTab === 'AKINHTA'
                    ? 'bg-blue-600 text-white shadow-md border border-blue-400/40'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                Ακίνητοι ({akinhtaStations.length})
              </button>
            )}
          </div>
        </div>

        {/* Main Stations List Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {filteredStations.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-3 bg-slate-950/40 rounded-3xl border border-white/5">
              <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-white/10 flex items-center justify-center text-slate-400 mx-auto">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white uppercase">
                  {filterTab === 'CONNECTED_ONLY'
                    ? 'ΔΕΝ ΥΠΑΡΧΟΥΝ ΚΑΤΕΙΛΗΜΜΕΝΟΙ ΣΤΑΘΜΟΙ'
                    : 'ΔΕΝ ΒΡΕΘΗΚΑΝ ΣΤΑΘΜΟΙ'}
                </h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  {filterTab === 'CONNECTED_ONLY'
                    ? 'Όλα τα περιπολικά είναι αυτή τη στιγμή ελεύθερα προς επιλογή από οποιαδήποτε συσκευή στην Πύλη.'
                    : 'Δοκιμάστε να αλλάξετε τα κριτήρια αναζήτησης ή την καρτέλα φίλτρου.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredStations.map(code => {
                const claim = getStationClaim(code);
                const isConnected = Boolean(claim);
                const center = getStationCenter(code);
                const isThisReleasing = releasingStation === code;

                return (
                  <div
                    key={code}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      isConnected
                        ? 'bg-gradient-to-r from-emerald-950/50 via-slate-900/95 to-slate-900 border-emerald-500/70 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-400/30'
                        : 'bg-slate-950/60 border-white/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {/* Station Info */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-mono font-black text-sm sm:text-base border shrink-0 ${
                        isConnected
                          ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400/60 shadow-inner'
                          : 'bg-slate-800/80 text-slate-400 border-white/10'
                      }`}>
                        {code}
                      </div>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-200">
                            {center}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider font-mono ${
                            isConnected
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            {isConnected ? 'Συνδεδεμένος' : 'Ελεύθερος'}
                          </span>
                        </div>

                        {isConnected && claim ? (
                          <div className="text-[11px] text-slate-300 flex items-center gap-2 flex-wrap font-medium">
                            <span className="flex items-center gap-1 text-emerald-300">
                              <Clock className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>{formatClaimTime(claim.timestamp, claim.claimedAt)}</span>
                            </span>
                            {claim.clientId && (
                              <span className="text-[10px] font-mono text-slate-400 truncate max-w-[140px]">
                                {claim.clientId}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500 block">
                            Διαθέσιμος για επιλογή στην Πύλη
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="shrink-0">
                      {isConnected ? (
                        <button
                          type="button"
                          onClick={() => handleReleaseSingle(code)}
                          disabled={isThisReleasing || isReleasingAll}
                          className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 active:scale-95 text-white rounded-xl text-xs font-black transition flex items-center gap-1.5 border border-red-400/50 shadow-md shadow-red-950/50 cursor-pointer disabled:opacity-50"
                          title={`Αποδέσμευση του σταθμού ${code}`}
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>{isThisReleasing ? 'Αποδέσμευση...' : 'Αποδέσμευση'}</span>
                        </button>
                      ) : (
                        <span className="text-slate-600 text-xs font-bold px-2 py-1">
                          —
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Help Note & Close */}
        <div className="p-4 sm:p-5 bg-slate-950/80 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-slate-300 text-xs">
            <span className="text-amber-400 font-bold">💡 Οδηγία:</span>
            <span>
              Εάν ένα πλήρωμα αντιμετωπίζει πρόβλημα εισόδου (π.χ. άνοιξε 2η καρτέλα), πατήστε <strong>«Αποδέσμευση»</strong> στον σταθμό του για να μπορέσει να συνδεθεί αμέσως.
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black transition cursor-pointer border border-white/10"
          >
            Κλείσιμο
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
