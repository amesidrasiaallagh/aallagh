import React, { useState, useEffect, useRef } from 'react';
import { useShift } from '../../context/ShiftContext';
import { PatrolPerformance, SupplementaryData, ShiftData } from '../../types';
import { isStationEqual, isKeyA, isKeyB, normalizeStationCode } from '../../utils/textUtils';
import { SecretarySignatureSVG } from '../Common/SecretarySignature';
import { SupervisorSignatureSVG } from '../Common/SupervisorSignature';
import { PerformanceProgressBar } from './PerformanceProgressBar';
import {
  Table,
  CheckCircle2,
  AlertCircle,
  Save,
  Shield,
  Layers,
  Activity,
  FileSpreadsheet,
  Car,
  ShieldAlert,
  Biohazard,
  Check,
  ChevronRight,
  TrendingUp,
  Printer,
  FileText,
  RotateCcw,
} from 'lucide-react';

export const CentersPerformanceView: React.FC = () => {
  const { shift, updatePerformance, updateSupplementary, updateForce } = useShift();
  const [subPage, setSubPage] = useState<'PAGE_1' | 'PAGE_2' | 'COVID'>('PAGE_1');
  const [printMode, setPrintMode] = useState<'PAGE_1' | 'PAGE_2' | 'ALL' | null>(null);

  const [covidData, setCovidData] = useState<SupplementaryData>({
    ...shift.supplementary,
  });

  // Keep covidData in sync with shift
  useEffect(() => {
    if (shift && shift.supplementary) {
      setCovidData({ ...shift.supplementary });
    }
  }, [shift.id, JSON.stringify(shift.supplementary)]);

  // Keyboard shortcut listener to toggle Page 1 / Page 2
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (isKeyA(e)) {
        setSubPage('PAGE_1');
      } else if (isKeyB(e)) {
        setSubPage('PAGE_2');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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

  // Helper to deduplicate stations by normalized code
  interface StationItem {
    code: string;
    center: 'A' | 'B' | 'E' | 'AKINHTA';
    label?: string;
  }

  const dedupeStations = (stations: StationItem[]): StationItem[] => {
    const seen = new Set<string>();
    return stations.filter(s => {
      const norm = normalizeStationCode(s.code || '');
      if (!norm || seen.has(norm)) return false;
      seen.add(norm);
      return true;
    });
  };

  // Group stations (filtered to truly registered ones and deduplicated)
  const aStations: StationItem[] = dedupeStations(
    (shift.stations?.aKentros || [])
      .filter(c => (typeof c === 'string' ? c.trim().length > 0 : Boolean(c)))
      .map(c => ({ code: typeof c === 'string' ? c.trim() : c, center: 'A' as const }))
  );
  const bStations: StationItem[] = dedupeStations(
    (shift.stations?.bKentros || [])
      .filter(c => (typeof c === 'string' ? c.trim().length > 0 : Boolean(c)))
      .map(c => ({ code: typeof c === 'string' ? c.trim() : c, center: 'B' as const }))
  );
  const eStations: StationItem[] = dedupeStations(
    (shift.stations?.eKentros || [])
      .filter(c => (typeof c === 'string' ? c.trim().length > 0 : Boolean(c)))
      .map(c => ({ code: typeof c === 'string' ? c.trim() : c, center: 'E' as const }))
  );
  const akinhtaStations: StationItem[] = dedupeStations(
    (shift.stations?.akinhta || [])
      .filter(a => a && ((a.code && a.code.trim()) || (a.label && a.label.trim())))
      .map(a => ({
        code: (a.code && a.code.trim()) || 'ΑΚΙΝΗΤΟ',
        label: (a.label && a.label.trim()) || '',
        center: 'AKINHTA' as const,
      }))
  );

  const handleCellChange = async (stationCode: string, field: keyof PatrolPerformance, value: number) => {
    if (shift.isLocked) return;
    await updatePerformance(stationCode, { [field]: Math.max(0, value) });
  };

  const handleCovidChange = async (field: keyof SupplementaryData, val: number) => {
    if (shift.isLocked) return;
    const safeVal = isNaN(val) ? 0 : Math.max(0, val);
    const updated = { ...covidData, [field]: safeVal };
    setCovidData(updated);
    await updateSupplementary(updated);
  };

  // Calculate totals for a station list
  const calcStationTotals = (stationList: { code: string; center: string }[]) => {
    return stationList.reduce(
      (acc, s) => {
        const p = getPerf(s.code, s.center);
        acc.smataKentrou += Number(p.smataKentrou) || 0;
        acc.elegxoiOximaton += Number(p.elegxoiOximaton) || 0;
        acc.elegxoiAtomonImedapoi += Number(p.elegxoiAtomonImedapoi) || 0;
        acc.elegxoiAtomonAllodapoi += Number(p.elegxoiAtomonAllodapoi) || 0;
        acc.prosagogesImedapoi += Number(p.prosagogesImedapoi) || 0;
        acc.prosagogesAllodapoi += Number(p.prosagogesAllodapoi) || 0;
        acc.minyseisGenika += Number(p.minyseisGenika) || 0;
        acc.troxPointSystem += Number(p.troxPointSystem) || 0;
        acc.troxLoipesKliseis += Number(p.troxLoipesKliseis) || 0;
        acc.troxStathmefseis += Number(p.troxStathmefseis) || 0;
        acc.troxMynyseisKOK += Number(p.troxMynyseisKOK) || 0;
        acc.syllipseisListia += Number(p.syllipseisListia) || 0;
        acc.syllipseisArpagiTsantas += Number(p.syllipseisArpagiTsantas) || 0;
        acc.syllipseisOpla += Number(p.syllipseisOpla) || 0;
        acc.syllipseisNarkotika += Number(p.syllipseisNarkotika) || 0;
        acc.syllipseisKlopesDiarrixeis += Number(p.syllipseisKlopesDiarrixeis) || 0;
        acc.syllipseisLoipaAdikimata += Number(p.syllipseisLoipaAdikimata) || 0;
        acc.anevreseisAftokinita += Number(p.anevreseisAftokinita) || 0;
        acc.anevreseisDikyKla += Number(p.anevreseisDikyKla) || 0;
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
        syllipseisListia: 0,
        syllipseisArpagiTsantas: 0,
        syllipseisOpla: 0,
        syllipseisNarkotika: 0,
        syllipseisKlopesDiarrixeis: 0,
        syllipseisLoipaAdikimata: 0,
        anevreseisAftokinita: 0,
        anevreseisDikyKla: 0,
      }
    );
  };

  const totalsCenterA = calcStationTotals(aStations);
  const totalsCenterB = calcStationTotals(bStations);
  const totalsCenterE = calcStationTotals(eStations);
  const totalsAkinhta = calcStationTotals(akinhtaStations.map(a => ({ code: a.code, center: 'AKINHTA' })));

  // Auto-calculated forces: strictly synched with registered patrol cars (0 if no registered stations)
  const totalPatrolCarsCount = aStations.length + bStations.length + eStations.length + akinhtaStations.length;
  const diatithemenaMesaCount = totalPatrolCarsCount;
  const diatithemenoiAstynomikoiCount = diatithemenaMesaCount * 2;

  // Helper for Greek shift designation (exclusively Α' Αλλαγή)
  const getGreekShiftDesignation = (_s?: ShiftData): string => {
    return "Α'";
  };

  // Grand Total
  const grandTotals = {
    smataKentrou: totalsCenterA.smataKentrou + totalsCenterB.smataKentrou + totalsCenterE.smataKentrou + totalsAkinhta.smataKentrou,
    elegxoiOximaton: totalsCenterA.elegxoiOximaton + totalsCenterB.elegxoiOximaton + totalsCenterE.elegxoiOximaton + totalsAkinhta.elegxoiOximaton,
    elegxoiAtomonImedapoi: totalsCenterA.elegxoiAtomonImedapoi + totalsCenterB.elegxoiAtomonImedapoi + totalsCenterE.elegxoiAtomonImedapoi + totalsAkinhta.elegxoiAtomonImedapoi,
    elegxoiAtomonAllodapoi: totalsCenterA.elegxoiAtomonAllodapoi + totalsCenterB.elegxoiAtomonAllodapoi + totalsCenterE.elegxoiAtomonAllodapoi + totalsAkinhta.elegxoiAtomonAllodapoi,
    prosagogesImedapoi: totalsCenterA.prosagogesImedapoi + totalsCenterB.prosagogesImedapoi + totalsCenterE.prosagogesImedapoi + totalsAkinhta.prosagogesImedapoi,
    prosagogesAllodapoi: totalsCenterA.prosagogesAllodapoi + totalsCenterB.prosagogesAllodapoi + totalsCenterE.prosagogesAllodapoi + totalsAkinhta.prosagogesAllodapoi,
    minyseisGenika: totalsCenterA.minyseisGenika + totalsCenterB.minyseisGenika + totalsCenterE.minyseisGenika + totalsAkinhta.minyseisGenika,
    troxPointSystem: totalsCenterA.troxPointSystem + totalsCenterB.troxPointSystem + totalsCenterE.troxPointSystem + totalsAkinhta.troxPointSystem,
    troxLoipesKliseis: totalsCenterA.troxLoipesKliseis + totalsCenterB.troxLoipesKliseis + totalsCenterE.troxLoipesKliseis + totalsAkinhta.troxLoipesKliseis,
    troxStathmefseis: totalsCenterA.troxStathmefseis + totalsCenterB.troxStathmefseis + totalsCenterE.troxStathmefseis + totalsAkinhta.troxStathmefseis,
    troxMynyseisKOK: totalsCenterA.troxMynyseisKOK + totalsCenterB.troxMynyseisKOK + totalsCenterE.troxMynyseisKOK + totalsAkinhta.troxMynyseisKOK,
    syllipseisListia: totalsCenterA.syllipseisListia + totalsCenterB.syllipseisListia + totalsCenterE.syllipseisListia + totalsAkinhta.syllipseisListia,
    syllipseisArpagiTsantas: totalsCenterA.syllipseisArpagiTsantas + totalsCenterB.syllipseisArpagiTsantas + totalsCenterE.syllipseisArpagiTsantas + totalsAkinhta.syllipseisArpagiTsantas,
    syllipseisOpla: totalsCenterA.syllipseisOpla + totalsCenterB.syllipseisOpla + totalsCenterE.syllipseisOpla + totalsAkinhta.syllipseisOpla,
    syllipseisNarkotika: totalsCenterA.syllipseisNarkotika + totalsCenterB.syllipseisNarkotika + totalsCenterE.syllipseisNarkotika + totalsAkinhta.syllipseisNarkotika,
    syllipseisKlopesDiarrixeis: totalsCenterA.syllipseisKlopesDiarrixeis + totalsCenterB.syllipseisKlopesDiarrixeis + totalsCenterE.syllipseisKlopesDiarrixeis + totalsAkinhta.syllipseisKlopesDiarrixeis,
    syllipseisLoipaAdikimata: totalsCenterA.syllipseisLoipaAdikimata + totalsCenterB.syllipseisLoipaAdikimata + totalsCenterE.syllipseisLoipaAdikimata + totalsAkinhta.syllipseisLoipaAdikimata,
    anevreseisAftokinita: totalsCenterA.anevreseisAftokinita + totalsCenterB.anevreseisAftokinita + totalsCenterE.anevreseisAftokinita + totalsAkinhta.anevreseisAftokinita,
    anevreseisDikyKla: totalsCenterA.anevreseisDikyKla + totalsCenterB.anevreseisDikyKla + totalsCenterE.anevreseisDikyKla + totalsAkinhta.anevreseisDikyKla,
  };

  const executePrint = () => {
    window.print();
  };

  // Helper for rendering editable cells inside the authentic paper grid
  const renderEditableCell = (stationCode: string, field: keyof PatrolPerformance, value: number) => {
    return (
      <td className={`border border-black p-0 text-center align-middle relative h-[23px] ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
        <input
          type="number"
          min="0"
          disabled={shift.isLocked}
          readOnly={shift.isLocked}
          value={value > 0 ? value : ''}
          placeholder="0"
          onChange={e => handleCellChange(stationCode, field, parseInt(e.target.value) || 0)}
          className={`w-full h-full text-center align-middle bg-transparent py-0 px-0 font-black text-black transition-colors text-[13px] ${
            shift.isLocked
              ? 'cursor-not-allowed opacity-90 select-text'
              : 'focus:outline-hidden focus:bg-blue-100 focus:ring-1 focus:ring-blue-600 placeholder:text-slate-300'
          }`}
        />
      </td>
    );
  };

  // Helper for rendering the exact authentic paper table (Interactive on-screen & identical to Screenshot 83)
  const renderInteractivePaperCenterSection = (
    title: string,
    stationList: { code: string; center: string; label?: string }[],
    totals: typeof totalsCenterA,
    targetRowCount: number
  ) => {
    const rows = [...stationList];
    const emptyRowsCount = Math.max(0, targetRowCount - rows.length);

    return (
      <table className="w-full text-center border-collapse border border-black text-[13px] mb-3 bg-white text-black font-sans">
        <thead>
          {/* Row 1: Main Group Headers */}
          <tr className="bg-white text-black font-bold">
            <th className="border border-black p-0.5 align-middle text-center w-[48px] h-[105px] bg-white" rowSpan={2}>
              <div className="sheet-vert-text font-black text-[16px] tracking-wide uppercase">
                <u>{title}</u>
              </div>
            </th>
            <th className="border border-black p-0.5 align-middle text-center w-[36px] h-[105px] bg-white" rowSpan={2}>
              <div className="sheet-vert-text font-bold text-[11.5px]">ΣΗΜΑΤΑ<br/>ΚΕΝΤΡΟΥ</div>
            </th>
            <th className="border border-black p-0.5 align-middle text-center w-[36px] h-[105px] bg-white" rowSpan={2}>
              <div className="sheet-vert-text font-bold text-[11.5px]">ΕΛΕΓΧΟΙ<br/>ΟΧΗΜΑΤΩΝ</div>
            </th>
            <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={2}>
              <u>ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ</u>
            </th>
            <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={2}>
              <u>ΠΡΟΣΑΓΩΓΕΣ</u>
            </th>
            <th className="border border-black p-0.5 align-middle text-center w-[36px] h-[105px] bg-white" rowSpan={2}>
              <div className="sheet-vert-text font-bold text-[11.5px]">ΜΗΝΥΣΕΙΣ<br/>ΓΕΝΙΚΑ</div>
            </th>
            <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={4}>
              <u>ΤΡΟΧΟΝΟΜΙΚΕΣ<br/>ΠΑΡΑΒΑΣΕΙΣ</u>
            </th>
            <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={6}>
              <u>ΣΥΛΛΗΨΕΙΣ</u>
            </th>
            <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={2}>
              <u>ΑΝΕΥΡΕΣΕΙΣ</u>
            </th>
          </tr>
          {/* Row 2: Sub-headers */}
          <tr className="bg-white text-black font-bold">
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΗΜΕΔΑΠΟΙ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΑΛΛΟΔΑΠΟΙ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΗΜΕΔΑΠΟΙ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΑΛΛΟΔΑΠΩΝ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[10.5px]">POINT<br/>SYSTEM</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΛΟΙΠΕΣ<br/>ΚΛΗΣΕΙΣ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[10px]">ΣΤΑΘΜΕΥΣΕΙΣ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΜΗΝΥΣΕΙΣ<br/>Κ.Ο.Κ.</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΛΗΣΤΕΙΑ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[10.5px] leading-tight">ΑΡΠΑΓΗ<br/>ΤΣΑΝΤΑΣ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΟΠΛΑ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΝΑΡΚΩΤΙΚΑ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[10.5px] leading-tight">ΚΛΟΠΕΣ -<br/>ΔΙΑΡΡΗΞΕΙΣ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[10px]">ΛΟΙΠΑ<br/>ΑΥΤΟΦΩΡΑ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΙΧΕ-ΙΧΦ</div></th>
            <th className="border border-black p-0.5 align-middle text-center w-[35px] h-[90px] bg-white"><div className="sheet-vert-text text-[11px]">ΔΙΚΥΚΛΑ</div></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ code, center, label }) => {
            const perf = getPerf(code, center);
            return (
              <tr key={code} className="hover:bg-blue-50/60 transition-colors h-[23px]">
                <td className="border border-black px-1.5 py-0.5 text-center align-middle font-black bg-slate-50/70 font-mono text-[12px] whitespace-nowrap">
                  <span className="font-bold block">{code}</span>
                  {label && <span className="text-[10px] text-slate-700 font-sans block truncate max-w-[130px] font-semibold">{label}</span>}
                </td>
                {renderEditableCell(code, 'smataKentrou', perf.smataKentrou)}
                {renderEditableCell(code, 'elegxoiOximaton', perf.elegxoiOximaton)}
                {renderEditableCell(code, 'elegxoiAtomonImedapoi', perf.elegxoiAtomonImedapoi)}
                {renderEditableCell(code, 'elegxoiAtomonAllodapoi', perf.elegxoiAtomonAllodapoi)}
                {renderEditableCell(code, 'prosagogesImedapoi', perf.prosagogesImedapoi)}
                {renderEditableCell(code, 'prosagogesAllodapoi', perf.prosagogesAllodapoi)}
                {renderEditableCell(code, 'minyseisGenika', perf.minyseisGenika)}
                {renderEditableCell(code, 'troxPointSystem', perf.troxPointSystem)}
                {renderEditableCell(code, 'troxLoipesKliseis', perf.troxLoipesKliseis)}
                {renderEditableCell(code, 'troxStathmefseis', perf.troxStathmefseis)}
                {renderEditableCell(code, 'troxMynyseisKOK', perf.troxMynyseisKOK)}
                {renderEditableCell(code, 'syllipseisListia', perf.syllipseisListia)}
                {renderEditableCell(code, 'syllipseisArpagiTsantas', perf.syllipseisArpagiTsantas)}
                {renderEditableCell(code, 'syllipseisOpla', perf.syllipseisOpla)}
                {renderEditableCell(code, 'syllipseisNarkotika', perf.syllipseisNarkotika)}
                {renderEditableCell(code, 'syllipseisKlopesDiarrixeis', perf.syllipseisKlopesDiarrixeis)}
                {renderEditableCell(code, 'syllipseisLoipaAdikimata', perf.syllipseisLoipaAdikimata)}
                {renderEditableCell(code, 'anevreseisAftokinita', perf.anevreseisAftokinita)}
                {renderEditableCell(code, 'anevreseisDikyKla', perf.anevreseisDikyKla)}
              </tr>
            );
          })}
          {Array.from({ length: emptyRowsCount }).map((_, idx) => (
            <tr key={`empty-${idx}`} className="h-[22px]">
              <td className="border border-black bg-slate-50/40 font-mono text-[12px] text-center align-middle">&nbsp;</td>
              {Array.from({ length: 19 }).map((__, cIdx) => (
                <td key={cIdx} className="border border-black text-center align-middle">&nbsp;</td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-[#dceaf7] text-black font-black border-t-2 border-black h-[26px]">
            <td className="border border-black px-1.5 py-0.5 text-center align-middle font-black text-[13px]">ΣΥΝΟΛΟ</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.smataKentrou || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.elegxoiOximaton || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.elegxoiAtomonImedapoi || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.elegxoiAtomonAllodapoi || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.prosagogesImedapoi || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.prosagogesAllodapoi || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.minyseisGenika || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.troxPointSystem || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.troxLoipesKliseis || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.troxStathmefseis || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.troxMynyseisKOK || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.syllipseisListia || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.syllipseisArpagiTsantas || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.syllipseisOpla || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.syllipseisNarkotika || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.syllipseisKlopesDiarrixeis || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.syllipseisLoipaAdikimata || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.anevreseisAftokinita || 0}</td>
            <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[13px]">{totals.anevreseisDikyKla || 0}</td>
          </tr>
        </tfoot>
      </table>
    );
  };

  // Helper for rendering the exact PDF-style print table
  const renderPrintCenterSection = (
    title: string,
    stationList: { code: string; center: string; label?: string }[],
    totals: typeof totalsCenterA,
    targetRowCount: number
  ) => {
    // Fill up to targetRowCount rows with empty lines
    const rows = [...stationList];
    const emptyRowsCount = Math.max(0, targetRowCount - rows.length);

    return (
      <table className="pdf-table w-full text-center border-collapse">
        <colgroup>
          <col style={{ width: '14.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
          <col style={{ width: '4.5%' }} />
        </colgroup>
        <thead>
          {/* Row 1: Main Headers */}
          <tr className="pdf-header-row">
            <th className="pdf-th pdf-th-vert bg-white" rowSpan={2}>
              <div className="pdf-vert-center-title">
                <u>{title}</u>
              </div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white" rowSpan={2}>
              <div className="pdf-vert-text">ΣΗΜΑΤΑ<br/>ΚΕΝΤΡΟΥ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white" rowSpan={2}>
              <div className="pdf-vert-text">ΕΛΕΓΧΟΙ<br/>ΟΧΗΜΑΤΩΝ</div>
            </th>
            <th className="pdf-th pdf-th-group" colSpan={2}>
              <u>ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ</u>
            </th>
            <th className="pdf-th pdf-th-group" colSpan={2}>
              <u>ΠΡΟΣΑΓΩΓΕΣ</u>
            </th>
            <th className="pdf-th pdf-th-vert bg-white" rowSpan={2}>
              <div className="pdf-vert-text">ΜΗΝΥΣΕΙΣ<br/>ΓΕΝΙΚΑ</div>
            </th>
            <th className="pdf-th pdf-th-group" colSpan={4}>
              <u>ΤΡΟΧΟΝΟΜΙΚΕΣ<br/>ΠΑΡΑΒΑΣΕΙΣ</u>
            </th>
            <th className="pdf-th pdf-th-group" colSpan={6}>
              <u>ΣΥΛΛΗΨΕΙΣ</u>
            </th>
            <th className="pdf-th pdf-th-group" colSpan={2}>
              <u>ΑΝΕΥΡΕΣΕΙΣ</u>
            </th>
          </tr>
          {/* Row 2: Sub-headers */}
          <tr className="pdf-header-row">
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΗΜΕΔΑΠΟΙ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΑΛΛΟΔΑΠΟΙ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΗΜΕΔΑΠΟΙ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΑΛΛΟΔΑΠΩΝ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">POINT<br/>SYSTEM</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΛΟΙΠΕΣ<br/>ΚΛΗΣΕΙΣ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΣΤΑΘΜΕΥΣΕΙΣ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΜΗΝΥΣΕΙΣ<br/>Κ.Ο.Κ.</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΛΗΣΤΕΙΑ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text leading-tight">ΑΡΠΑΓΗ<br/>ΤΣΑΝΤΑΣ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΟΠΛΑ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΝΑΡΚΩΤΙΚΑ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text leading-tight">ΚΛΟΠΕΣ -<br/>ΔΙΑΡΡΗΞΕΙΣ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΛΟΙΠΑ<br/>ΑΥΤΟΦΩΡΑ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΙΧΕ-ΙΧΦ</div>
            </th>
            <th className="pdf-th pdf-th-vert bg-white">
              <div className="pdf-vert-text">ΔΙΚΥΚΛΑ</div>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ code, center, label }) => {
            const p = getPerf(code, center);
            const valOrEmpty = (v: number) => (v > 0 ? v : '');
            return (
              <tr key={code} className="pdf-row">
                <td className="pdf-td-code font-bold">
                  <span className="whitespace-nowrap inline-block">{code}</span>
                  {label && <span className="pdf-td-label block truncate">{label}</span>}
                </td>
                <td className="pdf-td">{valOrEmpty(p.smataKentrou)}</td>
                <td className="pdf-td">{valOrEmpty(p.elegxoiOximaton)}</td>
                <td className="pdf-td">{valOrEmpty(p.elegxoiAtomonImedapoi)}</td>
                <td className="pdf-td">{valOrEmpty(p.elegxoiAtomonAllodapoi)}</td>
                <td className="pdf-td">{valOrEmpty(p.prosagogesImedapoi)}</td>
                <td className="pdf-td">{valOrEmpty(p.prosagogesAllodapoi)}</td>
                <td className="pdf-td">{valOrEmpty(p.minyseisGenika)}</td>
                <td className="pdf-td">{valOrEmpty(p.troxPointSystem)}</td>
                <td className="pdf-td">{valOrEmpty(p.troxLoipesKliseis)}</td>
                <td className="pdf-td">{valOrEmpty(p.troxStathmefseis)}</td>
                <td className="pdf-td">{valOrEmpty(p.troxMynyseisKOK)}</td>
                <td className="pdf-td">{valOrEmpty(p.syllipseisListia)}</td>
                <td className="pdf-td">{valOrEmpty(p.syllipseisArpagiTsantas)}</td>
                <td className="pdf-td">{valOrEmpty(p.syllipseisOpla)}</td>
                <td className="pdf-td">{valOrEmpty(p.syllipseisNarkotika)}</td>
                <td className="pdf-td">{valOrEmpty(p.syllipseisKlopesDiarrixeis)}</td>
                <td className="pdf-td">{valOrEmpty(p.syllipseisLoipaAdikimata)}</td>
                <td className="pdf-td">{valOrEmpty(p.anevreseisAftokinita)}</td>
                <td className="pdf-td">{valOrEmpty(p.anevreseisDikyKla)}</td>
              </tr>
            );
          })}
          {/* Empty rows for vertical balance */}
          {Array.from({ length: emptyRowsCount }).map((_, idx) => (
            <tr key={`empty-${idx}`} className="pdf-row pdf-empty-row">
              <td className="pdf-td-code">&nbsp;</td>
              {Array.from({ length: 19 }).map((_, cIdx) => (
                <td key={cIdx} className="pdf-td">&nbsp;</td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="pdf-total-row">
            <td className="pdf-td-code font-bold whitespace-nowrap">ΣΥΝΟΛΟ</td>
            <td className="pdf-td">{totals.smataKentrou}</td>
            <td className="pdf-td">{totals.elegxoiOximaton}</td>
            <td className="pdf-td">{totals.elegxoiAtomonImedapoi}</td>
            <td className="pdf-td">{totals.elegxoiAtomonAllodapoi}</td>
            <td className="pdf-td">{totals.prosagogesImedapoi}</td>
            <td className="pdf-td">{totals.prosagogesAllodapoi}</td>
            <td className="pdf-td">{totals.minyseisGenika}</td>
            <td className="pdf-td">{totals.troxPointSystem}</td>
            <td className="pdf-td">{totals.troxLoipesKliseis}</td>
            <td className="pdf-td">{totals.troxStathmefseis}</td>
            <td className="pdf-td">{totals.troxMynyseisKOK}</td>
            <td className="pdf-td">{totals.syllipseisListia}</td>
            <td className="pdf-td">{totals.syllipseisArpagiTsantas}</td>
            <td className="pdf-td">{totals.syllipseisOpla}</td>
            <td className="pdf-td">{totals.syllipseisNarkotika}</td>
            <td className="pdf-td">{totals.syllipseisKlopesDiarrixeis}</td>
            <td className="pdf-td">{totals.syllipseisLoipaAdikimata}</td>
            <td className="pdf-td">{totals.anevreseisAftokinita}</td>
            <td className="pdf-td">{totals.anevreseisDikyKla}</td>
          </tr>
        </tfoot>
      </table>
    );
  };

  return (
    <div className="space-y-4">
      {/* Dynamic Screen & Print CSS to perfectly match the PDF layout (Screenshot 83) */}
      <style>{`
        table th, table td {
          text-align: center;
          vertical-align: middle;
        }
        .sheet-vert-text {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          white-space: normal;
          font-size: 9.5px;
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -0.2px;
          text-align: center;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-height: 90px;
          height: 100%;
          overflow: hidden;
          box-sizing: border-box;
          word-break: break-word;
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 4mm 5mm 4mm 5mm;
          }
          html, body {
            background-color: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          #centers-performance-print-container, #centers-performance-print-container * {
            visibility: visible !important;
            color: #000000 !important;
            border-color: #000000 !important;
          }
          .no-print {
            display: none !important;
            visibility: hidden !important;
          }
          #centers-performance-print-container {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }
          .pdf-page {
            width: 100% !important;
            box-sizing: border-box !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .pdf-page-1 {
            page-break-before: avoid !important;
            break-before: avoid !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
          }
          .pdf-page-2 {
            page-break-before: avoid !important;
            break-before: avoid !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
          }
          .pdf-page-3 {
            page-break-before: avoid !important;
            break-before: avoid !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
            width: 200mm !important;
            height: 285mm !important;
            position: relative !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .pdf-page-3-rotator {
            width: 275mm !important;
            height: 190mm !important;
            position: absolute !important;
            top: 4mm !important;
            left: 4mm !important;
            transform-origin: top left !important;
            transform: rotate(90deg) translateY(-100%) !important;
            box-sizing: border-box !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: flex-start !important;
          }
          .pdf-table {
            width: 100% !important;
            border-collapse: collapse !important;
            border: 1.2px solid #000 !important;
            margin-bottom: 3px !important;
            font-size: 10px !important;
            line-height: 1.1 !important;
            text-align: center !important;
            table-layout: fixed !important;
          }
          .pdf-table th,
          .pdf-table td {
            text-align: center !important;
            vertical-align: middle !important;
            color: #000000 !important;
            box-sizing: border-box !important;
          }
          .pdf-header-row th {
            background-color: #ffffff !important;
            color: #000000 !important;
            font-weight: 900 !important;
            border: 1px solid #000 !important;
            padding: 1px 0.5px !important;
            text-align: center !important;
            vertical-align: middle !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
          }
          .pdf-th-title {
            font-size: 11.5px !important;
            text-align: center !important;
            vertical-align: middle !important;
            font-weight: 900 !important;
            color: #000000 !important;
            white-space: nowrap !important;
          }
          .pdf-th-group {
            background-color: #bfbfbf !important;
            color: #000000 !important;
            font-size: 9.5px !important;
            font-weight: 900 !important;
            text-align: center !important;
            vertical-align: middle !important;
            letter-spacing: -0.1px !important;
            padding: 1.5px 0.5px !important;
            border: 1px solid #000 !important;
            line-height: 1.05 !important;
          }
          .pdf-th-vert {
            height: 74px !important;
            max-height: 78px !important;
            vertical-align: middle !important;
            padding: 1px 0 !important;
            background-color: #ffffff !important;
            text-align: center !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
          }
          .pdf-vert-text {
            writing-mode: vertical-rl !important;
            transform: rotate(180deg) !important;
            white-space: normal !important;
            font-size: 9.5px !important;
            font-weight: 900 !important;
            line-height: 1.05 !important;
            letter-spacing: -0.15px !important;
            text-align: center !important;
            margin: 0 auto !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 100% !important;
            max-height: 72px !important;
            height: 100% !important;
            color: #000000 !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
            word-break: break-word !important;
          }
          .pdf-vert-center-title {
            writing-mode: vertical-rl !important;
            transform: rotate(180deg) !important;
            white-space: nowrap !important;
            font-size: 11.5px !important;
            font-weight: 900 !important;
            text-align: center !important;
            margin: 0 auto !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 100% !important;
            height: 100% !important;
            letter-spacing: 0.5px !important;
            color: #000000 !important;
          }
          .pdf-row td {
            border: 1px solid #000 !important;
            padding: 1px 0.5px !important;
            height: auto !important;
            min-height: 12px !important;
            font-size: 10px !important;
            font-weight: 800 !important;
            color: #000000 !important;
            text-align: center !important;
            vertical-align: middle !important;
          }
          .pdf-empty-row td {
            height: 12px !important;
            text-align: center !important;
            vertical-align: middle !important;
          }
          .pdf-td-code {
            text-align: center !important;
            vertical-align: middle !important;
            font-weight: 900 !important;
            font-size: 10.5px !important;
            color: #000000 !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: clip !important;
          }
          .pdf-td-label {
            font-size: 7.5px !important;
            color: #000000 !important;
            font-weight: 700 !important;
            line-height: 1 !important;
            margin-top: 0.5px !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
          }
          .pdf-td {
            text-align: center !important;
            vertical-align: middle !important;
            font-size: 10px !important;
            font-weight: 800 !important;
            color: #000000 !important;
          }
          .pdf-total-row td {
            background-color: #f2f2f2 !important;
            font-weight: 900 !important;
            border: 1.2px solid #000 !important;
            padding: 1.5px 0.5px !important;
            font-size: 10.5px !important;
            color: #000000 !important;
            text-align: center !important;
            vertical-align: middle !important;
          }
          .pdf-top-banner {
            border: 1.2px solid #000 !important;
            background-color: #ffffff !important;
            margin-bottom: 3px !important;
          }
          .pdf-top-title {
            background-color: #cfe2f3 !important;
            border-bottom: 1.2px solid #000 !important;
            padding: 5px 0 !important;
            font-weight: 900 !important;
            font-size: 15px !important;
            text-align: center !important;
            letter-spacing: 0.5px !important;
            color: #000000 !important;
          }
          .pdf-top-shift-row {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 14px !important;
            padding: 4px 8px !important;
            background-color: #ffffff !important;
            font-weight: 900 !important;
            font-size: 13px !important;
            color: #000000 !important;
          }
          .pdf-shift-label {
            font-weight: 900 !important;
            font-size: 13px !important;
            color: #000000 !important;
          }
          .pdf-highlight-box {
            background-color: #fef08a !important;
            padding: 2px 14px !important;
            border: 1px solid #00000066 !important;
            font-weight: 900 !important;
            font-size: 13px !important;
            color: #000000 !important;
          }
          .pdf-signatures-box {
            margin-top: 10px !important;
            font-size: 9.5px !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            color: #000000 !important;
          }
          .pdf-signatures-box * {
            color: #000000 !important;
            stroke: #000000 !important;
          }
          .pdf-supp-table {
            width: 100% !important;
            border-collapse: collapse !important;
            border: 1.5px solid #000 !important;
            table-layout: fixed !important;
          }
          .pdf-supp-th-group {
            background-color: #ffffff !important;
            color: #000000 !important;
            font-size: 8px !important;
            font-weight: 900 !important;
            text-align: center !important;
            vertical-align: middle !important;
            padding: 2px 0.5px !important;
            border: 1px solid #000 !important;
            line-height: 1.15 !important;
            overflow: hidden !important;
          }
          .pdf-supp-th-col {
            vertical-align: middle !important;
            padding: 1.5px 0.2px !important;
            background-color: #ffffff !important;
            text-align: center !important;
            border: 1px solid #000 !important;
            font-size: 7px !important;
            font-weight: 900 !important;
            line-height: 1.15 !important;
            letter-spacing: -0.1px !important;
            word-break: break-word !important;
            overflow: hidden !important;
            color: #000000 !important;
          }
          .pdf-supp-val {
            height: 38px !important;
            font-size: 12.5px !important;
            font-weight: 900 !important;
            text-align: center !important;
            vertical-align: middle !important;
            border: 1px solid #000 !important;
            font-family: monospace !important;
            color: #000000 !important;
          }
        }
      `}</style>

      {/* Live Patrol Performance Submission Progress Bar (Excluded: A 106A, A 106A1, A 106A2) */}
      <PerformanceProgressBar />

      {/* Ribbon Navigation & Actions (Hidden during print) */}
      <div className="bg-slate-900/90 backdrop-blur-xl p-3 rounded-3xl border border-white/10 flex flex-wrap items-center justify-between gap-3 shadow-xl no-print">
        <div className="flex items-center gap-2 overflow-x-auto text-xs font-bold no-scrollbar">
          {/* 1. Α' ΚΑΙ Β' ΚΕΝΤΡΟ */}
          <button
            onClick={() => setSubPage('PAGE_1')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
              subPage === 'PAGE_1'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50 border border-blue-400/40'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Table className="w-4 h-4 text-blue-300" />
            <span>Α' ΚΑΙ Β' ΚΕΝΤΡΟ</span>
            <span className="px-2 py-0.5 rounded-md bg-blue-950/80 border border-blue-400/30 text-[10px] font-mono text-blue-200">
              {aStations.length + bStations.length} Σταθμοί
            </span>
          </button>

          {/* 2. Ε' ΚΕΝΤΡΟ & ΑΚΙΝΗΤΑ */}
          <button
            onClick={() => setSubPage('PAGE_2')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
              subPage === 'PAGE_2'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50 border border-emerald-400/40'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-300" />
            <span>Ε' ΚΕΝΤΡΟ & ΑΚΙΝΗΤΑ</span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-400/30 text-[10px] font-mono text-emerald-200">
              {eStations.length} Ε' · {akinhtaStations.length} Ακίνητα
            </span>
          </button>

          {/* 3. ΑΠΟΔΟΣΗ COVID */}
          <button
            onClick={() => setSubPage('COVID')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition cursor-pointer ${
              subPage === 'COVID'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-950/50 border border-amber-400/40'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Biohazard className="w-4 h-4 text-amber-300" />
            <span>ΑΠΟΔΟΣΗ COVID</span>
          </button>
        </div>

        {/* Print Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={executePrint}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-black transition shadow-lg shadow-blue-950/50 border border-blue-400/40 cursor-pointer active:scale-95"
            title="Εκτύπωση: 1η Σελίδα (Α' & Β' Κέντρο), 2η Σελίδα (Ε' Κέντρο & Σύνολα) και 3η Σελίδα (Απόδοση COVID)"
          >
            <Printer className="w-4 h-4" />
            <span>Εκτύπωση Απόδοσης</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SCREEN VIEW: 1η ΣΕΛΙΔΑ (Α' & Β' ΚΕΝΤΡΟ)                                    */}
      {/* ========================================================================= */}
      {subPage === 'PAGE_1' && (
        <div className="space-y-4 no-print">
          {/* Authentic Paper Document Container */}
          <div className="bg-white text-black p-4 sm:p-6 rounded-xl shadow-2xl border border-slate-300 overflow-x-auto">
            {/* Top Header Banner */}
            <div className="text-center font-black text-base sm:text-lg md:text-xl py-2 bg-[#cfe2f3] text-black border border-black uppercase tracking-wider mb-1 font-sans">
              Α΄ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ ΑΥΤΟΚΙΝΗΤΩΝ
            </div>
            <div className="flex items-center justify-center gap-2 sm:gap-3 py-2 bg-white text-black border border-black text-xs sm:text-sm md:text-base font-bold mb-3 font-sans">
              <span className="font-extrabold">ΑΠΟΔΟΣΗ ΒΑΡΔΙΑΣ:</span>
              <span className="bg-[#fef08a] px-3 py-0.5 border border-black/30 font-black font-mono text-sm sm:text-base">{shift.timeRange}</span>
              <span className="font-extrabold">ΤΗΣ</span>
              <span className="bg-[#fef08a] px-3 py-0.5 border border-black/30 font-black font-mono text-sm sm:text-base">{shift.date}</span>
            </div>

            {/* Α' & Β' Κέντρο Authentic Tables */}
            <div className="space-y-4">
              {renderInteractivePaperCenterSection("Α' ΚΕΝΤΡΟ", aStations, totalsCenterA, Math.max(20, aStations.length))}
              {renderInteractivePaperCenterSection("Β' ΚΕΝΤΡΟ", bStations, totalsCenterB, Math.max(20, bStations.length))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SCREEN VIEW: 2η ΣΕΛΙΔΑ (Ε' ΚΕΝΤΡΟ, ΑΚΙΝΗΤΑ, ΣΥΝΟΛΑ & ΥΠΟΓΡΑΦΕΣ)          */}
      {/* ========================================================================= */}
      {subPage === 'PAGE_2' && (
        <div className="space-y-4 no-print">
          {/* Authentic Paper Document Container */}
          <div className="bg-white text-black p-4 sm:p-6 rounded-xl shadow-2xl border border-slate-300 overflow-x-auto space-y-4">
            {/* 1. Ε' Κέντρο Table */}
            {renderInteractivePaperCenterSection("Ε' ΚΕΝΤΡΟ", eStations, totalsCenterE, Math.max(20, eStations.length))}

            {/* 2. Ακίνητα Table */}
            {renderInteractivePaperCenterSection("ΑΚΙΝΗΤΑ", akinhtaStations, totalsAkinhta, Math.max(5, akinhtaStations.length))}

            {/* 3. Συγκεντρωτικός Πίνακας Συνόλων */}
            <table className="w-full text-center border-collapse border border-black text-[13px] mb-4 bg-white text-black font-sans">
              <thead>
                <tr className="bg-white text-black font-bold">
                  <th className="border border-black p-0.5 align-middle text-center w-[48px] h-[105px] bg-white" rowSpan={2}>
                    <div className="sheet-vert-text font-black text-[16px] tracking-wide uppercase">
                      <u>ΣΥΝΟΛΑ</u>
                    </div>
                  </th>
                  <th className="border border-black p-0.5 align-middle text-center w-[36px] h-[105px] bg-white" rowSpan={2}>
                    <div className="sheet-vert-text font-bold text-[11.5px]">ΣΗΜΑΤΑ<br/>ΚΕΝΤΡΟΥ</div>
                  </th>
                  <th className="border border-black p-0.5 align-middle text-center w-[36px] h-[105px] bg-white" rowSpan={2}>
                    <div className="sheet-vert-text font-bold text-[11.5px]">ΕΛΕΓΧΟΙ<br/>ΟΧΗΜΑΤΩΝ</div>
                  </th>
                  <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={2}>
                    <u>ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ</u>
                  </th>
                  <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={2}>
                    <u>ΠΡΟΣΑΓΩΓΕΣ</u>
                  </th>
                  <th className="border border-black p-0.5 align-middle text-center w-[36px] h-[105px] bg-white" rowSpan={2}>
                    <div className="sheet-vert-text font-bold text-[11.5px]">ΜΗΝΥΣΕΙΣ<br/>ΓΕΝΙΚΑ</div>
                  </th>
                  <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={4}>
                    <u>ΤΡΟΧΟΝΟΜΙΚΕΣ<br/>ΠΑΡΑΒΑΣΕΙΣ</u>
                  </th>
                  <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={6}>
                    <u>ΣΥΛΛΗΨΕΙΣ</u>
                  </th>
                  <th className="border border-black py-1.5 px-0.5 text-center align-middle font-black text-[12.5px] bg-[#bfbfbf] text-black" colSpan={2}>
                    <u>ΑΝΕΥΡΕΣΕΙΣ</u>
                  </th>
                </tr>
                <tr className="bg-white text-black font-bold">
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΗΜΕΔΑΠΟΙ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΑΛΛΟΔΑΠΟΙ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΗΜΕΔΑΠΟΙ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΑΛΛΟΔΑΠΩΝ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10px]">POINT<br/>SYSTEM</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10px]">ΛΟΙΠΕΣ<br/>ΚΛΗΣΕΙΣ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[9.5px]">ΣΤΑΘΜΕΥΣΕΙΣ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10px]">ΜΗΝΥΣΕΙΣ<br/>Κ.Ο.Κ.</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΛΗΣΤΕΙΑ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10px] leading-tight">ΑΡΠΑΓΗ<br/>ΤΣΑΝΤΑΣ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΟΠΛΑ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΝΑΡΚΩΤΙΚΑ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10px] leading-tight">ΚΛΟΠΕΣ -<br/>ΔΙΑΡΡΗΞΕΙΣ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[9.5px]">ΛΟΙΠΑ<br/>ΑΥΤΟΦΩΡΑ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΙΧΕ-ΙΧΦ</div></th>
                  <th className="border border-black p-0.5 align-middle text-center w-[34px] h-[85px] bg-white"><div className="sheet-vert-text text-[10.5px]">ΔΙΚΥΚΛΑ</div></th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12px]">
                {/* Row A */}
                <tr className="hover:bg-blue-50/50">
                  <td className="border border-black px-1.5 py-0.5 text-center align-middle font-black bg-slate-50/70 font-sans">Α'</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.smataKentrou}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.elegxoiOximaton}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.elegxoiAtomonImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.elegxoiAtomonAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.prosagogesImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.prosagogesAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.minyseisGenika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.troxPointSystem}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.troxLoipesKliseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.troxStathmefseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.troxMynyseisKOK}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.syllipseisListia}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.syllipseisArpagiTsantas}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.syllipseisOpla}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.syllipseisNarkotika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.syllipseisKlopesDiarrixeis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.syllipseisLoipaAdikimata}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.anevreseisAftokinita}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterA.anevreseisDikyKla}</td>
                </tr>
                {/* Row B */}
                <tr className="hover:bg-blue-50/50">
                  <td className="border border-black px-1.5 py-0.5 text-center align-middle font-black bg-slate-50/70 font-sans">Β'</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.smataKentrou}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.elegxoiOximaton}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.elegxoiAtomonImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.elegxoiAtomonAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.prosagogesImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.prosagogesAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.minyseisGenika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.troxPointSystem}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.troxLoipesKliseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.troxStathmefseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.troxMynyseisKOK}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.syllipseisListia}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.syllipseisArpagiTsantas}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.syllipseisOpla}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.syllipseisNarkotika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.syllipseisKlopesDiarrixeis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.syllipseisLoipaAdikimata}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.anevreseisAftokinita}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterB.anevreseisDikyKla}</td>
                </tr>
                {/* Row E */}
                <tr className="hover:bg-blue-50/50">
                  <td className="border border-black px-1.5 py-0.5 text-center align-middle font-black bg-slate-50/70 font-sans">Ε'</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.smataKentrou}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.elegxoiOximaton}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.elegxoiAtomonImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.elegxoiAtomonAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.prosagogesImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.prosagogesAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.minyseisGenika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.troxPointSystem}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.troxLoipesKliseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.troxStathmefseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.troxMynyseisKOK}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.syllipseisListia}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.syllipseisArpagiTsantas}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.syllipseisOpla}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.syllipseisNarkotika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.syllipseisKlopesDiarrixeis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.syllipseisLoipaAdikimata}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.anevreseisAftokinita}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsCenterE.anevreseisDikyKla}</td>
                </tr>
                {/* Row AKINHTA */}
                <tr className="hover:bg-blue-50/50">
                  <td className="border border-black px-1.5 py-0.5 text-center align-middle font-black bg-slate-50/70 font-sans">ΑΚΙΝΗΤΑ</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.smataKentrou}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.elegxoiOximaton}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.elegxoiAtomonImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.elegxoiAtomonAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.prosagogesImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.prosagogesAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.minyseisGenika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.troxPointSystem}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.troxLoipesKliseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.troxStathmefseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.troxMynyseisKOK}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.syllipseisListia}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.syllipseisArpagiTsantas}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.syllipseisOpla}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.syllipseisNarkotika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.syllipseisKlopesDiarrixeis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.syllipseisLoipaAdikimata}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.anevreseisAftokinita}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle">{totalsAkinhta.anevreseisDikyKla}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="bg-[#dceaf7] text-black font-black border-t-2 border-black h-[24px]">
                  <td className="border border-black px-1.5 py-0.5 text-center align-middle font-black text-[12px]">ΓΕΝΙΚΟ<br/>ΣΥΝΟΛΟ</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.smataKentrou}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.elegxoiOximaton}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.elegxoiAtomonImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.elegxoiAtomonAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.prosagogesImedapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.prosagogesAllodapoi}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.minyseisGenika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.troxPointSystem}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.troxLoipesKliseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.troxStathmefseis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.troxMynyseisKOK}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.syllipseisListia}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.syllipseisArpagiTsantas}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.syllipseisOpla}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.syllipseisNarkotika}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.syllipseisKlopesDiarrixeis}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.syllipseisLoipaAdikimata}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.anevreseisAftokinita}</td>
                  <td className="border border-black px-1 py-0.5 text-center align-middle font-bold text-[12px]">{grandTotals.anevreseisDikyKla}</td>
                </tr>
              </tfoot>
            </table>

            {/* 4. Signatures Section matching PDF */}
            <div className="pt-2 border-t border-black/20">
              <div className="text-right font-bold text-xs mb-3 font-mono">
                ΑΘΗΝΑ, {shift.date}
              </div>
              <div className="grid grid-cols-2 gap-8 text-center">
                {/* Secretary */}
                <div>
                  <div className="font-bold text-[11px] mb-0.5">-Ο-</div>
                  <div className="font-bold text-xs mb-1 uppercase">ΓΡΑΜΜΑΤΕΑΣ Α' ΑΛΛΑΓΗΣ</div>
                  <div className="flex justify-center my-1">
                    <SecretarySignatureSVG className="w-48 h-14 text-black" />
                  </div>
                  <div className="font-bold text-xs uppercase mt-1">ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ</div>
                  <div className="font-bold text-[10px] uppercase text-slate-700">ΑΡΧΙΦΥΛΑΚΑΣ</div>
                </div>

                {/* Supervisor */}
                <div>
                  <div className="font-bold text-[11px] mb-0.5">-Ο-</div>
                  <div className="font-bold text-xs mb-1 uppercase">ΠΡΟΪΣΤΑΜΕΝΟΣ Α' ΑΛΛΑΓΗΣ</div>
                  <div className="flex justify-center my-1">
                    <SupervisorSignatureSVG className="w-48 h-14 text-black" />
                  </div>
                  <div className="font-bold text-xs uppercase mt-1">ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ</div>
                  <div className="font-bold text-[10px] uppercase text-slate-700">Υ/Β</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SCREEN VIEW: 3η ΣΕΛΙΔΑ (ΣΥΜΠΛΗΡΩΜΑΤΙΚΑ ΣΤΟΙΧΕΙΑ / COVID)                  */}
      {/* ========================================================================= */}
      {subPage === 'COVID' && (
        <div className="space-y-4 no-print">
          {/* Authentic Paper Document Container */}
          <div className="bg-white text-black p-4 sm:p-8 rounded-xl shadow-2xl border border-slate-300 overflow-x-auto max-w-6xl mx-auto font-sans">
            {/* Top Left Header Info */}
            <div className="flex justify-start mb-3 font-sans font-black text-xs sm:text-sm text-black">
              <div className="space-y-1 text-left min-w-[220px]">
                <div className="flex justify-between gap-4 border-b border-black/10 pb-0.5">
                  <span className="font-extrabold text-slate-700">ΗΜΕΡΟΜΗΝΙΑ :</span>
                  <span className="font-mono font-black">{shift.date}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-black/10 pb-0.5">
                  <span className="font-extrabold text-slate-700">ΑΛΛΑΓΗ :</span>
                  <span className="font-mono font-black">{getGreekShiftDesignation(shift)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="font-extrabold text-slate-700">ΩΡΑΡΙΟ :</span>
                  <span className="font-mono font-black">{shift.timeRange}</span>
                </div>
              </div>
            </div>

            {/* Centered Document Title */}
            <div className="text-center my-4">
              <h1 className="font-black text-base sm:text-lg md:text-xl uppercase tracking-wide text-black">
                ΣΥΜΠΛΗΡΩΜΑΤΙΚΑ ΣΤΟΙΧΕΙΑ ΣΤΗΝ ΑΠΟΔΟΣΗ - ΔΡΑΣΤΗΡΙΟΤΗΤΑ
              </h1>
              <p className="text-xs sm:text-sm text-slate-800 font-medium italic mt-1">
                (να προσκομίζεται μαζί με την ΑΠΟΔΟΣΗ – ΔΡΑΣΤΗΡΙΟΤΗΤΑ στο Γρ. Πληροφορικής Άμεσης Δράσης)
              </p>
            </div>

            {/* 18-Column Authentic Table */}
            <div className="overflow-x-auto my-6 border-2 border-black">
              <table className="w-full border-collapse text-center text-black" style={{ tableLayout: 'fixed', minWidth: '1080px' }}>
                <thead>
                  {/* Row 1: Main Categories */}
                  <tr className="bg-[#f2f2f2] border-b border-black font-black text-xs">
                    <th colSpan={3} className="border border-black p-2 text-center">Α) ΓΕΝΙΚΑ ΣΤΟΙΧΕΙΑ</th>
                    <th colSpan={3} className="border border-black p-2 text-center">Β) ΔΡΑΣΤΗΡΙΟΤΗΤΑ</th>
                    <th colSpan={4} className="border border-black p-2 text-center">Γ) ΔΙΑΤΑΡΑΞΗ</th>
                    <th colSpan={1} className="border border-black p-2 text-center">Δ. Κ.Ο.Κ.</th>
                    <th colSpan={7} className="border border-black p-2 text-center">Ε) ΕΛΕΓΧΟΣ ΕΦΑΡΜΟΓΗΣ ΜΕΤΡΩΝ COVID19</th>
                  </tr>

                  {/* Row 2: Sub-groups & Column Titles */}
                  <tr className="border-b border-black text-[7.5px] md:text-[8px] font-bold">
                    {/* Section A */}
                    <th rowSpan={2} className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΑΡΙΘΜΟΣ<br/>ΠΡΑΓΜΑΤΟ-<br/>ΠΟΙΗΘΕΝΤΩΝ
                    </th>
                    <th rowSpan={2} className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΑΡΙΘΜΟΣ<br/>ΔΙΑΤΙΘΕΜΕΝΩΝ<br/>ΑΣΤΥΝΟΜΙΚΩΝ
                    </th>
                    <th rowSpan={2} className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΑΡΙΘΜΟΣ<br/>ΔΙΑΤΙΘΕΜΕΝΩΝ<br/>ΜΕΣΩΝ
                    </th>

                    {/* Section B */}
                    <th colSpan={2} className="border border-black p-1 text-center font-bold text-[7.5px] md:text-[8px] bg-[#fafafa] leading-[1.12]">
                      ΣΥΛΛΗΨΕΙΣ ΑΤΟΜΩΝ ΣΤΑ Μ.Μ.Μ.<br/><span className="underline font-bold">(ΠΟΡΤΟΦΟΛΑΔΕΣ)</span>
                    </th>
                    <th rowSpan={2} className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΑΡΙΘΜΟΣ<br/>ΕΛΕΓΧΩΝ<br/>ΚΑΤΑΣΤ/ΤΩΝ<br/><span className="underline font-bold">(ΓΕΝΙΚΑ)</span>
                    </th>

                    {/* Section C */}
                    <th rowSpan={2} className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΑΡΙΘΜΟΣ<br/>ΕΛΕΓΧΩΝ<br/>ΓΙΑ<br/>ΔΙΑΤΑΡΑΞΗ
                    </th>
                    <th colSpan={2} className="border border-black p-1 text-center font-bold text-[7.5px] md:text-[8px] bg-[#fafafa] leading-[1.12]">
                      ΑΡΙΘΜΟΣ<br/>ΒΕΒΑΙΩΘΕΙΣΩΝ<br/>ΠΑΡΑΒΑΣΕΩΝ ΓΙΑ<br/>ΔΙΑΤΑΡΑΞΗ
                    </th>
                    <th rowSpan={2} className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΑΡΙΘΜΟΣ<br/>ΣΦΡΑΓΙΣΕΩΝ<br/>ΚΑΤΑΣΤΗΜΑΤΩΝ<br/>ΓΙΑ ΔΙΑΤΑΡΑΞΗ
                    </th>

                    {/* Section D */}
                    <th rowSpan={2} className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΠΑΡΑΒΑΣΕΙΣ<br/>Κ.Ο.Κ.<br/><span className="underline font-bold">(ΡΑΜΠΕΣ<br/>Α.Μ.Ε.Α.)</span>
                    </th>

                    {/* Section E */}
                    <th colSpan={3} className="border border-black p-1 text-center font-bold text-[8px] md:text-[8.5px] bg-[#fafafa] leading-[1.12]">
                      ΚΑΤΑΣΤΗΜΑΤΑ
                    </th>
                    <th colSpan={2} className="border border-black p-1 text-center font-bold text-[8px] md:text-[8.5px] bg-[#fafafa] leading-[1.12]">
                      Μ.Μ.Μ.
                    </th>
                    <th colSpan={2} className="border border-black p-1 text-center font-bold text-[8px] md:text-[8.5px] bg-[#fafafa] leading-[1.12]">
                      ΛΟΙΠΑ ΣΗΜΕΙΑ
                    </th>
                  </tr>

                  {/* Row 3: Leaf Column Titles */}
                  <tr className="border-b-2 border-black text-[7.5px] md:text-[8px] font-bold">
                    {/* Section B Leaves */}
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΗΜΕΔΑΠΟΙ
                    </th>
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΑΛΛΟΔΑΠΟΙ
                    </th>

                    {/* Section C Leaves */}
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΜΗΝΥΣΕΙΣ
                    </th>
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΑΥΤΟΦΩΡΑ
                    </th>

                    {/* Section E Leaves - Καταστήματα */}
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΕΛΕΓΧΟΙ<br/>ΚΑΤΑΣΤΗΜΑΤΩΝ
                    </th>
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ
                    </th>
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΠΑΡΑΒΑΣΕΙΣ
                    </th>

                    {/* Section E Leaves - Μ.Μ.Μ. */}
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ
                    </th>
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΠΑΡΑΒΑΣΕΙΣ
                    </th>

                    {/* Section E Leaves - Λοιπά Σημεία */}
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ
                    </th>
                    <th className="border border-black p-0.5 align-middle text-center w-[5.55%] bg-white leading-[1.12] overflow-hidden">
                      ΠΑΡΑΒΑΣΕΙΣ
                    </th>
                  </tr>
                </thead>

                {/* Row 4: Values with direct interactive inputs */}
                <tbody className="font-mono text-sm">
                  <tr className="h-14 bg-white hover:bg-amber-50/40">
                    {/* 1. ΑΡΙΘΜΟΣ ΠΡΑΓΜΑΤΟΠΟΙΗΘΕΝΤΩΝ - ΚΕΝΟ */}
                    <td className="border border-black p-0 text-center align-middle font-black bg-slate-100/50">
                    </td>

                    {/* 2. ΑΡΙΘΜΟΣ ΔΙΑΤΙΘΕΜΕΝΩΝ ΑΣΤΥΝΟΜΙΚΩΝ */}
                    <td className="border border-black p-0 text-center align-middle font-black bg-slate-50/60">
                      <div className="w-full h-12 flex items-center justify-center font-black text-sm font-mono text-black" title="Αυτόματος υπολογισμός: Διατιθέμενα Μέσα × 2">
                        {diatithemenoiAstynomikoiCount}
                      </div>
                    </td>

                    {/* 3. ΑΡΙΘΜΟΣ ΔΙΑΤΙΘΕΜΕΝΩΝ ΜΕΣΩΝ */}
                    <td className="border border-black p-0 text-center align-middle font-black bg-slate-50/60">
                      <div className="w-full h-12 flex items-center justify-center font-black text-sm font-mono text-black" title="Αυτόματος υπολογισμός: Σύνολο Εισαχθέντων Περιπολικών">
                        {diatithemenaMesaCount}
                      </div>
                    </td>

                    {/* 4. ΠΟΡΤΟΦΟΛΑΔΕΣ ΗΜΕΔΑΠΟΙ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.portofoladesImedapoi || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('portofoladesImedapoi', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 5. ΠΟΡΤΟΦΟΛΑΔΕΣ ΑΛΛΟΔΑΠΟΙ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.portofoladesAllodapoi || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('portofoladesAllodapoi', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 6. ΕΛΕΓΧΟΙ ΚΑΤΑΣΤΗΜΑΤΩΝ ΓΕΝΙΚΑ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.elegxoiKatastimatonGenika || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('elegxoiKatastimatonGenika', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 7. ΕΛΕΓΧΟΙ ΓΙΑ ΔΙΑΤΑΡΑΞΗ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.elegxoiGiaDiataraxi || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('elegxoiGiaDiataraxi', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 8. ΔΙΑΤΑΡΑΞΗ ΜΗΝΥΣΕΙΣ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.minyseisDiataraxi || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('minyseisDiataraxi', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 9. ΔΙΑΤΑΡΑΞΗ ΑΥΤΟΦΩΡΑ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.autoforaDiataraxi || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('autoforaDiataraxi', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 10. ΣΦΡΑΓΙΣΕΙΣ ΚΑΤΑΣΤΗΜΑΤΩΝ ΓΙΑ ΔΙΑΤΑΡΑΞΗ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.sfragiseisKatastimaton || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('sfragiseisKatastimaton', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 11. ΠΑΡΑΒΑΣΕΙΣ ΚΟΚ ΡΑΜΠΕΣ ΑΜΕΑ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.paravaseisKokRampesAMEA || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('paravaseisKokRampesAMEA', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 12. COVID ΚΑΤΑΣΤΗΜΑΤΑ - ΕΛΕΓΧΟΙ ΚΑΤΑΣΤΗΜΑΤΩΝ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.elegxoiKatastimataMyna || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('elegxoiKatastimataMyna', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 13. COVID ΚΑΤΑΣΤΗΜΑΤΑ - ΕΛΕΓΧΟΙ ΑΤΟΜΩΝ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.elegxoiAtomonKatastimata || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('elegxoiAtomonKatastimata', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 14. COVID ΚΑΤΑΣΤΗΜΑΤΑ - ΠΑΡΑΒΑΣΕΙΣ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.paravaseisKatastimata || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('paravaseisKatastimata', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 15. COVID Μ.Μ.Μ. - ΕΛΕΓΧΟΙ ΑΤΟΜΩΝ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.elegxoiAtomonMMM || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('elegxoiAtomonMMM', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 16. COVID Μ.Μ.Μ. - ΠΑΡΑΒΑΣΕΙΣ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.paravaseisMMM || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('paravaseisMMM', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>

                    {/* 17. COVID ΛΟΙΠΑ - ΕΛΕΓΧΟΙ ΑΤΟΜΩΝ */}
                    <td className="border border-black p-0 text-center align-middle font-black bg-slate-50/60">
                      <div className="w-full h-12 flex items-center justify-center font-black text-sm font-mono text-black" title="Αυτόματος υπολογισμός: Γενικό Σύνολο Ελεγχθέντων Ατόμων (Ημεδαποί + Αλλοδαποί)">
                        {grandTotals.elegxoiAtomonImedapoi + grandTotals.elegxoiAtomonAllodapoi}
                      </div>
                    </td>

                    {/* 18. COVID ΛΟΙΠΑ - ΠΑΡΑΒΑΣΕΙΣ */}
                    <td className={`border border-black p-0 text-center align-middle font-black ${shift.isLocked ? 'bg-slate-50/40' : ''}`}>
                      <input
                        type="number"
                        min="0"
                        disabled={shift.isLocked}
                        readOnly={shift.isLocked}
                        value={covidData.paravaseisLoipa || ''}
                        placeholder="0"
                        onChange={e => handleCovidChange('paravaseisLoipa', parseInt(e.target.value) || 0)}
                        className={`w-full h-12 text-center align-middle font-bold text-sm bg-transparent font-mono ${
                          shift.isLocked ? 'cursor-not-allowed opacity-90 select-text' : 'focus:outline-hidden focus:bg-amber-100'
                        }`}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PRINT-ONLY CONTAINER (EXACT 100% REPLICA OF THE PROVIDED OFFICIAL PDF)     */}
      {/* ========================================================================= */}
      <div id="centers-performance-print-container" className="hidden print:block print-container">
        {/* PAGE 1: Α' & Β' ΚΕΝΤΡΟ */}
        <div className="pdf-page pdf-page-1">
          {/* Top Header Banner matching Screenshot 81 */}
          <div className="pdf-top-banner">
            <div className="pdf-top-title">Α΄ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ ΑΥΤΟΚΙΝΗΤΩΝ</div>
            <div className="pdf-top-shift-row">
              <span className="pdf-shift-label">ΑΠΟΔΟΣΗ ΒΑΡΔΙΑΣ:</span>
              <span className="pdf-highlight-box">{shift.timeRange}</span>
              <span className="pdf-shift-label">ΤΗΣ</span>
              <span className="pdf-highlight-box">{shift.date}</span>
            </div>
          </div>

          {/* 1. Α' Κέντρο Table */}
          {renderPrintCenterSection("Α' ΚΕΝΤΡΟ", aStations, totalsCenterA, Math.max(20, aStations.length))}

          {/* 2. Β' Κέντρο Table */}
          {renderPrintCenterSection("Β' ΚΕΝΤΡΟ", bStations, totalsCenterB, Math.max(20, bStations.length))}
        </div>

        {/* PAGE 2: Ε' ΚΕΝΤΡΟ, ΑΚΙΝΗΤΑ, ΣΥΝΟΛΑ & ΥΠΟΓΡΑΦΕΣ */}
        <div className="pdf-page pdf-page-2">
          {/* 1. Ε' Κέντρο Table */}
          {renderPrintCenterSection("Ε' ΚΕΝΤΡΟ", eStations, totalsCenterE, Math.max(20, eStations.length))}

          {/* 2. Ακίνητα Table */}
          {renderPrintCenterSection("ΑΚΙΝΗΤΑ", akinhtaStations, totalsAkinhta, Math.max(5, akinhtaStations.length))}

          {/* 3. Συγκεντρωτικός Πίνακας Συνόλων */}
          <table className="pdf-table w-full text-center border-collapse">
            <colgroup>
              <col style={{ width: '14.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '4.5%' }} />
            </colgroup>
            <tbody>
              <tr className="pdf-row">
                <td className="pdf-td-code font-bold whitespace-nowrap">Α'</td>
                <td className="pdf-td">{totalsCenterA.smataKentrou}</td>
                <td className="pdf-td">{totalsCenterA.elegxoiOximaton}</td>
                <td className="pdf-td">{totalsCenterA.elegxoiAtomonImedapoi}</td>
                <td className="pdf-td">{totalsCenterA.elegxoiAtomonAllodapoi}</td>
                <td className="pdf-td">{totalsCenterA.prosagogesImedapoi}</td>
                <td className="pdf-td">{totalsCenterA.prosagogesAllodapoi}</td>
                <td className="pdf-td">{totalsCenterA.minyseisGenika}</td>
                <td className="pdf-td">{totalsCenterA.troxPointSystem}</td>
                <td className="pdf-td">{totalsCenterA.troxLoipesKliseis}</td>
                <td className="pdf-td">{totalsCenterA.troxStathmefseis}</td>
                <td className="pdf-td">{totalsCenterA.troxMynyseisKOK}</td>
                <td className="pdf-td">{totalsCenterA.syllipseisListia}</td>
                <td className="pdf-td">{totalsCenterA.syllipseisArpagiTsantas}</td>
                <td className="pdf-td">{totalsCenterA.syllipseisOpla}</td>
                <td className="pdf-td">{totalsCenterA.syllipseisNarkotika}</td>
                <td className="pdf-td">{totalsCenterA.syllipseisKlopesDiarrixeis}</td>
                <td className="pdf-td">{totalsCenterA.syllipseisLoipaAdikimata}</td>
                <td className="pdf-td">{totalsCenterA.anevreseisAftokinita}</td>
                <td className="pdf-td">{totalsCenterA.anevreseisDikyKla}</td>
              </tr>
              <tr className="pdf-row">
                <td className="pdf-td-code font-bold whitespace-nowrap">Β'</td>
                <td className="pdf-td">{totalsCenterB.smataKentrou}</td>
                <td className="pdf-td">{totalsCenterB.elegxoiOximaton}</td>
                <td className="pdf-td">{totalsCenterB.elegxoiAtomonImedapoi}</td>
                <td className="pdf-td">{totalsCenterB.elegxoiAtomonAllodapoi}</td>
                <td className="pdf-td">{totalsCenterB.prosagogesImedapoi}</td>
                <td className="pdf-td">{totalsCenterB.prosagogesAllodapoi}</td>
                <td className="pdf-td">{totalsCenterB.minyseisGenika}</td>
                <td className="pdf-td">{totalsCenterB.troxPointSystem}</td>
                <td className="pdf-td">{totalsCenterB.troxLoipesKliseis}</td>
                <td className="pdf-td">{totalsCenterB.troxStathmefseis}</td>
                <td className="pdf-td">{totalsCenterB.troxMynyseisKOK}</td>
                <td className="pdf-td">{totalsCenterB.syllipseisListia}</td>
                <td className="pdf-td">{totalsCenterB.syllipseisArpagiTsantas}</td>
                <td className="pdf-td">{totalsCenterB.syllipseisOpla}</td>
                <td className="pdf-td">{totalsCenterB.syllipseisNarkotika}</td>
                <td className="pdf-td">{totalsCenterB.syllipseisKlopesDiarrixeis}</td>
                <td className="pdf-td">{totalsCenterB.syllipseisLoipaAdikimata}</td>
                <td className="pdf-td">{totalsCenterB.anevreseisAftokinita}</td>
                <td className="pdf-td">{totalsCenterB.anevreseisDikyKla}</td>
              </tr>
              <tr className="pdf-row">
                <td className="pdf-td-code font-bold whitespace-nowrap">Ε'</td>
                <td className="pdf-td">{totalsCenterE.smataKentrou}</td>
                <td className="pdf-td">{totalsCenterE.elegxoiOximaton}</td>
                <td className="pdf-td">{totalsCenterE.elegxoiAtomonImedapoi}</td>
                <td className="pdf-td">{totalsCenterE.elegxoiAtomonAllodapoi}</td>
                <td className="pdf-td">{totalsCenterE.prosagogesImedapoi}</td>
                <td className="pdf-td">{totalsCenterE.prosagogesAllodapoi}</td>
                <td className="pdf-td">{totalsCenterE.minyseisGenika}</td>
                <td className="pdf-td">{totalsCenterE.troxPointSystem}</td>
                <td className="pdf-td">{totalsCenterE.troxLoipesKliseis}</td>
                <td className="pdf-td">{totalsCenterE.troxStathmefseis}</td>
                <td className="pdf-td">{totalsCenterE.troxMynyseisKOK}</td>
                <td className="pdf-td">{totalsCenterE.syllipseisListia}</td>
                <td className="pdf-td">{totalsCenterE.syllipseisArpagiTsantas}</td>
                <td className="pdf-td">{totalsCenterE.syllipseisOpla}</td>
                <td className="pdf-td">{totalsCenterE.syllipseisNarkotika}</td>
                <td className="pdf-td">{totalsCenterE.syllipseisKlopesDiarrixeis}</td>
                <td className="pdf-td">{totalsCenterE.syllipseisLoipaAdikimata}</td>
                <td className="pdf-td">{totalsCenterE.anevreseisAftokinita}</td>
                <td className="pdf-td">{totalsCenterE.anevreseisDikyKla}</td>
              </tr>
              <tr className="pdf-row">
                <td className="pdf-td-code font-bold whitespace-nowrap">ΑΚΙΝΗΤΑ</td>
                <td className="pdf-td">{totalsAkinhta.smataKentrou}</td>
                <td className="pdf-td">{totalsAkinhta.elegxoiOximaton}</td>
                <td className="pdf-td">{totalsAkinhta.elegxoiAtomonImedapoi}</td>
                <td className="pdf-td">{totalsAkinhta.elegxoiAtomonAllodapoi}</td>
                <td className="pdf-td">{totalsAkinhta.prosagogesImedapoi}</td>
                <td className="pdf-td">{totalsAkinhta.prosagogesAllodapoi}</td>
                <td className="pdf-td">{totalsAkinhta.minyseisGenika}</td>
                <td className="pdf-td">{totalsAkinhta.troxPointSystem}</td>
                <td className="pdf-td">{totalsAkinhta.troxLoipesKliseis}</td>
                <td className="pdf-td">{totalsAkinhta.troxStathmefseis}</td>
                <td className="pdf-td">{totalsAkinhta.troxMynyseisKOK}</td>
                <td className="pdf-td">{totalsAkinhta.syllipseisListia}</td>
                <td className="pdf-td">{totalsAkinhta.syllipseisArpagiTsantas}</td>
                <td className="pdf-td">{totalsAkinhta.syllipseisOpla}</td>
                <td className="pdf-td">{totalsAkinhta.syllipseisNarkotika}</td>
                <td className="pdf-td">{totalsAkinhta.syllipseisKlopesDiarrixeis}</td>
                <td className="pdf-td">{totalsAkinhta.syllipseisLoipaAdikimata}</td>
                <td className="pdf-td">{totalsAkinhta.anevreseisAftokinita}</td>
                <td className="pdf-td">{totalsAkinhta.anevreseisDikyKla}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="pdf-total-row">
                <td className="pdf-td-code font-bold whitespace-nowrap">ΓΕΝΙΚΟ ΣΥΝΟΛΟ</td>
                <td className="pdf-td">{grandTotals.smataKentrou}</td>
                <td className="pdf-td">{grandTotals.elegxoiOximaton}</td>
                <td className="pdf-td">{grandTotals.elegxoiAtomonImedapoi}</td>
                <td className="pdf-td">{grandTotals.elegxoiAtomonAllodapoi}</td>
                <td className="pdf-td">{grandTotals.prosagogesImedapoi}</td>
                <td className="pdf-td">{grandTotals.prosagogesAllodapoi}</td>
                <td className="pdf-td">{grandTotals.minyseisGenika}</td>
                <td className="pdf-td">{grandTotals.troxPointSystem}</td>
                <td className="pdf-td">{grandTotals.troxLoipesKliseis}</td>
                <td className="pdf-td">{grandTotals.troxStathmefseis}</td>
                <td className="pdf-td">{grandTotals.troxMynyseisKOK}</td>
                <td className="pdf-td">{grandTotals.syllipseisListia}</td>
                <td className="pdf-td">{grandTotals.syllipseisArpagiTsantas}</td>
                <td className="pdf-td">{grandTotals.syllipseisOpla}</td>
                <td className="pdf-td">{grandTotals.syllipseisNarkotika}</td>
                <td className="pdf-td">{grandTotals.syllipseisKlopesDiarrixeis}</td>
                <td className="pdf-td">{grandTotals.syllipseisLoipaAdikimata}</td>
                <td className="pdf-td">{grandTotals.anevreseisAftokinita}</td>
                <td className="pdf-td">{grandTotals.anevreseisDikyKla}</td>
              </tr>
            </tfoot>
          </table>

          {/* 4. Signatures Section matching PDF */}
          <div className="pdf-signatures-box">
            <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '9px', marginBottom: '14px' }}>
              ΑΘΗΝΑ, {shift.date}
            </div>
            <table style={{ width: '100%', border: 'none', borderCollapse: 'collapse', textAlign: 'center' }}>
              <tbody>
                <tr>
                  <td style={{ width: '50%', verticalAlign: 'top', border: 'none' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '8.5px', marginBottom: '2px' }}>-Ο-</div>
                    <div style={{ fontWeight: 'bold', fontSize: '9px', marginBottom: '6px' }}>ΓΡΑΜΜΑΤΕΑΣ Α' ΑΛΛΑΓΗΣ</div>
                    <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                      <SecretarySignatureSVG className="w-48 h-16 text-black" />
                    </div>
                    <div style={{ fontWeight: 'bold', fontSize: '8.5px', marginTop: '4px' }}>ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ</div>
                    <div style={{ fontWeight: 'bold', fontSize: '8px' }}>ΑΡΧΙΦΥΛΑΚΑΣ</div>
                  </td>
                  <td style={{ width: '50%', verticalAlign: 'top', border: 'none' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '8.5px', marginBottom: '2px' }}>-Ο-</div>
                    <div style={{ fontWeight: 'bold', fontSize: '9px', marginBottom: '6px' }}>ΠΡΟΪΣΤΑΜΕΝΟΣ Α' ΑΛΛΑΓΗΣ</div>
                    <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                      <SupervisorSignatureSVG className="w-48 h-16 text-black" />
                    </div>
                    <div style={{ fontWeight: 'bold', fontSize: '8.5px', marginTop: '4px' }}>ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ</div>
                    <div style={{ fontWeight: 'bold', fontSize: '8px' }}>Υ/Β</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* PAGE 3: ΣΥΜΠΛΗΡΩΜΑΤΙΚΑ ΣΤΟΙΧΕΙΑ ΣΤΗΝ ΑΠΟΔΟΣΗ - ΔΡΑΣΤΗΡΙΟΤΗΤΑ (COVID) */}
        <div className="pdf-page pdf-page-3">
          <div className="pdf-page-3-rotator">
            {/* Top Row: Date/Shift at left side of landscape container (rotates to top-right of portrait paper) */}
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '8px' }}>
              <div style={{ textAlign: 'left', fontSize: '10px', fontWeight: 'bold', lineHeight: '1.45', color: '#000' }}>
                <div>ΗΜΕΡΟΜΗΝΙΑ&nbsp;&nbsp;:&nbsp;&nbsp;<span style={{ fontWeight: '900', fontFamily: 'monospace' }}>{shift.date}</span></div>
                <div>ΑΛΛΑΓΗ&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;:&nbsp;&nbsp;<span style={{ fontWeight: '900', fontFamily: 'monospace' }}>{getGreekShiftDesignation(shift)}</span></div>
                <div>ΩΡΑΡΙΟ&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;:&nbsp;&nbsp;<span style={{ fontWeight: '900', fontFamily: 'monospace' }}>{shift.timeRange}</span></div>
              </div>
            </div>

            {/* Centered Document Title */}
            <div style={{ textAlign: 'center', marginBottom: '14px' }}>
              <div style={{ fontWeight: '900', fontSize: '12.5px', textTransform: 'uppercase', letterSpacing: '0.4px', color: '#000' }}>
                ΣΥΜΠΛΗΡΩΜΑΤΙΚΑ ΣΤΟΙΧΕΙΑ ΣΤΗΝ ΑΠΟΔΟΣΗ - ΔΡΑΣΤΗΡΙΟΤΗΤΑ
              </div>
              <div style={{ fontSize: '9px', color: '#000', marginTop: '2px', fontStyle: 'italic' }}>
                (να προσκομίζεται μαζί με την ΑΠΟΔΟΣΗ - ΔΡΑΣΤΗΡΙΟΤΗΤΑ στο Γρ. Πληροφορικής/Άμεσης Δράσης)
              </div>
            </div>

            {/* 18-Column Multi-level Header PDF Table */}
            <table className="pdf-supp-table">
              <thead>
                {/* Row 1: Main Category Groups */}
                <tr>
                  <th colSpan={3} className="pdf-supp-th-group">Α) ΓΕΝΙΚΑ ΣΤΟΙΧΕΙΑ</th>
                  <th colSpan={3} className="pdf-supp-th-group">Β) ΔΡΑΣΤΗΡΙΟΤΗΤΑ</th>
                  <th colSpan={4} className="pdf-supp-th-group">Γ) ΔΙΑΤΑΡΑΞΗ</th>
                  <th colSpan={1} className="pdf-supp-th-group">Δ. Κ.Ο.Κ.</th>
                  <th colSpan={7} className="pdf-supp-th-group">Ε) ΕΛΕΓΧΟΣ ΕΦΑΡΜΟΓΗΣ ΜΕΤΡΩΝ COVID19</th>
                </tr>

                {/* Row 2: Sub-groups & Column Titles */}
                <tr>
                  {/* Section A */}
                  <th rowSpan={2} className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΑΡΙΘΜΟΣ<br/>ΠΡΑΓΜΑΤΟ-<br/>ΠΟΙΗΘΕΝΤΩΝ
                  </th>
                  <th rowSpan={2} className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΑΡΙΘΜΟΣ<br/>ΔΙΑΤΙΘΕΜΕΝΩΝ<br/>ΑΣΤΥΝΟΜΙΚΩΝ
                  </th>
                  <th rowSpan={2} className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΑΡΙΘΜΟΣ<br/>ΔΙΑΤΙΘΕΜΕΝΩΝ<br/>ΜΕΣΩΝ
                  </th>

                  {/* Section B */}
                  <th colSpan={2} className="pdf-supp-th-group">
                    ΣΥΛΛΗΨΕΙΣ ΑΤΟΜΩΝ ΣΤΑ Μ.Μ.Μ.<br/><u>(ΠΟΡΤΟΦΟΛΑΔΕΣ)</u>
                  </th>
                  <th rowSpan={2} className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΑΡΙΘΜΟΣ<br/>ΕΛΕΓΧΩΝ<br/>ΚΑΤΑΣΤ/ΤΩΝ<br/><u>(ΓΕΝΙΚΑ)</u>
                  </th>

                  {/* Section C */}
                  <th rowSpan={2} className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΑΡΙΘΜΟΣ<br/>ΕΛΕΓΧΩΝ<br/>ΓΙΑ<br/>ΔΙΑΤΑΡΑΞΗ
                  </th>
                  <th colSpan={2} className="pdf-supp-th-group">
                    ΑΡΙΘΜΟΣ<br/>ΒΕΒΑΙΩΘΕΙΣΩΝ<br/>ΠΑΡΑΒΑΣΕΩΝ ΓΙΑ<br/>ΔΙΑΤΑΡΑΞΗ
                  </th>
                  <th rowSpan={2} className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΑΡΙΘΜΟΣ<br/>ΣΦΡΑΓΙΣΕΩΝ<br/>ΚΑΤΑΣΤΗΜΑΤΩΝ<br/>ΓΙΑ ΔΙΑΤΑΡΑΞΗ
                  </th>

                  {/* Section D */}
                  <th rowSpan={2} className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΠΑΡΑΒΑΣΕΙΣ<br/>Κ.Ο.Κ.<br/><u>(ΡΑΜΠΕΣ<br/>Α.Μ.Ε.Α.)</u>
                  </th>

                  {/* Section E */}
                  <th colSpan={3} className="pdf-supp-th-group">
                    ΚΑΤΑΣΤΗΜΑΤΑ
                  </th>
                  <th colSpan={2} className="pdf-supp-th-group">
                    Μ.Μ.Μ.
                  </th>
                  <th colSpan={2} className="pdf-supp-th-group">
                    ΛΟΙΠΑ ΣΗΜΕΙΑ
                  </th>
                </tr>

                {/* Row 3: Leaf Column Titles */}
                <tr>
                  {/* Section B Leaves */}
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΗΜΕΔΑΠΟΙ
                  </th>
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΑΛΛΟΔΑΠΟΙ
                  </th>

                  {/* Section C Leaves */}
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΜΗΝΥΣΕΙΣ
                  </th>
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΑΥΤΟΦΩΡΑ
                  </th>

                  {/* Section E Leaves - Καταστήματα */}
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΕΛΕΓΧΟΙ<br/>ΚΑΤΑΣΤΗΜΑΤΩΝ
                  </th>
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ
                  </th>
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΠΑΡΑΒΑΣΕΙΣ
                  </th>

                  {/* Section E Leaves - Μ.Μ.Μ. */}
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ
                  </th>
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΠΑΡΑΒΑΣΕΙΣ
                  </th>

                  {/* Section E Leaves - Λοιπά Σημεία */}
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ
                  </th>
                  <th className="pdf-supp-th-col" style={{ width: '5.55%' }}>
                    ΠΑΡΑΒΑΣΕΙΣ
                  </th>
                </tr>
              </thead>

              {/* Row 4: Values */}
              <tbody>
                <tr>
                  <td className="pdf-supp-val"></td>
                  <td className="pdf-supp-val">{diatithemenoiAstynomikoiCount}</td>
                  <td className="pdf-supp-val">{diatithemenaMesaCount}</td>
                  <td className="pdf-supp-val">{covidData.portofoladesImedapoi || 0}</td>
                  <td className="pdf-supp-val">{covidData.portofoladesAllodapoi || 0}</td>
                  <td className="pdf-supp-val">{covidData.elegxoiKatastimatonGenika || 0}</td>
                  <td className="pdf-supp-val">{covidData.elegxoiGiaDiataraxi || 0}</td>
                  <td className="pdf-supp-val">{covidData.minyseisDiataraxi || 0}</td>
                  <td className="pdf-supp-val">{covidData.autoforaDiataraxi || 0}</td>
                  <td className="pdf-supp-val">{covidData.sfragiseisKatastimaton || 0}</td>
                  <td className="pdf-supp-val">{covidData.paravaseisKokRampesAMEA || 0}</td>
                  <td className="pdf-supp-val">{covidData.elegxoiKatastimataMyna || 0}</td>
                  <td className="pdf-supp-val">{covidData.elegxoiAtomonKatastimata || 0}</td>
                  <td className="pdf-supp-val">{covidData.paravaseisKatastimata || 0}</td>
                  <td className="pdf-supp-val">{covidData.elegxoiAtomonMMM || 0}</td>
                  <td className="pdf-supp-val">{covidData.paravaseisMMM || 0}</td>
                  <td className="pdf-supp-val">{grandTotals.elegxoiAtomonImedapoi + grandTotals.elegxoiAtomonAllodapoi}</td>
                  <td className="pdf-supp-val">{covidData.paravaseisLoipa || 0}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
