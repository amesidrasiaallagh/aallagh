import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { ProsagogesList } from './ProsagogesList';
import { CentersPerformanceView } from './CentersPerformanceView';
import { ArrestsRecoveriesView } from './ArrestsRecoveriesView';
import { ArrestsCopyPasteView } from './ArrestsCopyPasteView';
import { FullShiftPrintBundleModal } from './FullShiftPrintBundleModal';
import { isSpecialExcludedStation, hasEnteredPerformance } from './PerformanceProgressBar';
import { normalizeStationCode, isStationEqual } from '../../utils/textUtils';
import {
  Table,
  ClipboardList,
  ShieldAlert,
  Car,
  FileSpreadsheet,
  Printer,
  Layers,
} from 'lucide-react';

export const ControlCenter: React.FC = () => {
  const { shift } = useShift();
  const [activeTab, setActiveTab] = useState<
    'PROSAGOGES' | 'CENTERS_PERFORMANCE' | 'ARRESTS_RECOVERIES' | 'ARRESTS_SUBDIRECTION'
  >('PROSAGOGES');
  const [showMasterPrintModal, setShowMasterPrintModal] = useState(false);

  const totalArrests = shift.autofora.filter(a => !a.isPreviousShift).reduce((sum, a) => sum + (a.arrestCount || 1), 0);
  const totalProsagoges = shift.prosagoges.reduce((sum, p) => sum + p.count, 0);
  const totalVehicles = shift.recoveredVehicles.length;

  // Calculate live performance stats (excluding Α 106Α, Α 106Α1, Α 106Α2)
  const aRaw = (shift.stations?.aKentros || []);
  const bRaw = (shift.stations?.bKentros || []);
  const eRaw = (shift.stations?.eKentros || []);
  const akinhtaRaw = (shift.stations?.akinhta || []).map(a => a.code);
  const allCodes = [...aRaw, ...bRaw, ...eRaw, ...akinhtaRaw];

  const seen = new Set<string>();
  let totalEligibleStations = 0;
  let submittedStationsCount = 0;

  for (const code of allCodes) {
    const norm = normalizeStationCode(code || '');
    if (!norm || seen.has(norm)) continue;
    if (isSpecialExcludedStation(norm) || isSpecialExcludedStation(code)) continue;
    seen.add(norm);
    totalEligibleStations++;

    const perf = shift.performances[code] || Object.values(shift.performances || {}).find((p: any) => isStationEqual(p?.stationCode, code));
    if (hasEnteredPerformance(perf)) {
      submittedStationsCount++;
    }
  }

  return (
    <div className="space-y-4 pb-16">
      {/* Tab Navigation Strip */}
      <div className="bg-slate-900/95 backdrop-blur-xl rounded-3xl border border-white/10 p-2.5 shadow-2xl">
        <div className="w-full text-xs">
          {/* 4 Navigation Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 w-full">
            {/* 1. ΚΑΡΤΕΛΑ: ΠΡΟΣΑΓΩΓΕΣ */}
            <button
              onClick={() => setActiveTab('PROSAGOGES')}
              className={`flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl font-bold whitespace-nowrap transition cursor-pointer w-full text-center ${
                activeTab === 'PROSAGOGES'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-950/60 border border-amber-400/50'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <ClipboardList className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Προσαγωγές</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-950/70 border border-amber-400/40 text-[11px] font-mono font-bold text-amber-200 shrink-0">
                {totalProsagoges}
              </span>
            </button>

            {/* 2. ΚΑΡΤΕΛΑ: ΑΠΟΔΟΣΗ ΚΕΝΤΡΩΝ */}
            <button
              onClick={() => setActiveTab('CENTERS_PERFORMANCE')}
              className={`flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl font-bold whitespace-nowrap transition cursor-pointer w-full text-center ${
                activeTab === 'CENTERS_PERFORMANCE'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/60 border border-blue-400/50'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Table className="w-4 h-4 text-blue-300 shrink-0" />
              <span>Απόδοση Κέντρων</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-950/70 border border-blue-400/40 text-[11px] font-mono font-bold text-blue-200 shrink-0">
                {submittedStationsCount}/{totalEligibleStations}
              </span>
            </button>

            {/* 3. ΚΑΡΤΕΛΑ: ΣΥΛΛΗΨΕΙΣ - ΑΝΕΥΡΕΣΕΙΣ */}
            <button
              onClick={() => setActiveTab('ARRESTS_RECOVERIES')}
              className={`flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl font-bold whitespace-nowrap transition cursor-pointer w-full text-center ${
                activeTab === 'ARRESTS_RECOVERIES'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/60 border border-emerald-400/50'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Συλλήψεις - Ανευρέσεις</span>
            </button>

            {/* 4. ΚΑΡΤΕΛΑ: ΣΥΛΛΗΨΕΙΣ ΓΙΑ ΥΠΟΔΙΕΥΘΥΝΣΗ */}
            <button
              onClick={() => setActiveTab('ARRESTS_SUBDIRECTION')}
              className={`flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl font-bold whitespace-nowrap transition cursor-pointer w-full text-center ${
                activeTab === 'ARRESTS_SUBDIRECTION'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/60 border border-red-400/50'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-red-300 shrink-0" />
              <span>Συλλήψεις για Υποδιεύθυνση</span>
              <span className="px-2 py-0.5 rounded-full bg-red-950/70 border border-red-400/40 text-[11px] font-mono font-bold text-red-200 shrink-0">
                {totalArrests}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Tab Component (Strictly 4 Cards) */}
      <div className="transition-all duration-300">
        {activeTab === 'PROSAGOGES' && <ProsagogesList />}
        {activeTab === 'CENTERS_PERFORMANCE' && <CentersPerformanceView />}
        {activeTab === 'ARRESTS_RECOVERIES' && <ArrestsRecoveriesView />}
        {activeTab === 'ARRESTS_SUBDIRECTION' && <ArrestsCopyPasteView />}
      </div>

      {/* Master 4-Sheet Print Modal */}
      <FullShiftPrintBundleModal
        isOpen={showMasterPrintModal}
        onClose={() => setShowMasterPrintModal(false)}
      />
    </div>
  );
};
