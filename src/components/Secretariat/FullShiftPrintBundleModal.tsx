import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { SecretarySignatureSVG } from '../Common/SecretarySignature';
import { SupervisorSignatureSVG } from '../Common/SupervisorSignature';
import { isStationEqual, normalizeStationCode } from '../../utils/textUtils';
import {
  OFFENSE_CATEGORIES,
  OFFICIAL_AUTOFORO_CATEGORIES,
  detectAutoforoPerformanceCategory,
  formatAnalysisOffenseTitle,
} from '../../data/defaultData';
import {
  Printer,
  X,
  FileText,
  Layers,
  CheckCircle2,
  Biohazard,
  ClipboardList,
  ShieldAlert,
  Table as TableIcon,
} from 'lucide-react';

interface FullShiftPrintBundleModalProps {
  isOpen: boolean;
  onClose: () => void;
  autoPrint?: boolean;
}

export const FullShiftPrintBundleModal: React.FC<FullShiftPrintBundleModalProps> = ({
  isOpen,
  onClose,
  autoPrint = false,
}) => {
  const { shift } = useShift();
  const [activePreviewTab, setActivePreviewTab] = useState<'ALL' | 'SHEET_1' | 'SHEET_2' | 'SHEET_3' | 'SHEET_4'>('ALL');

  // Trigger print
  const handlePrint = () => {
    window.print();
  };

  React.useEffect(() => {
    if (isOpen && autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoPrint]);

  if (!isOpen) return null;

  // -------------------------------------------------------------
  // Data calculations for Sheet 1 (Προσαγωγές)
  // -------------------------------------------------------------
  const prosagogesList = shift.prosagoges || [];
  const totalProsagoges = prosagogesList.reduce((sum, p) => sum + p.count, 0);
  const imedapoiProsagogesCount = prosagogesList.filter(p => p.category === 'ΗΜΕΔΑΠΟΣ').reduce((sum, p) => sum + p.count, 0);
  const allodapoiProsagogesCount = prosagogesList.filter(p => p.category === 'ΑΛΛΟΔΑΠΟΣ').reduce((sum, p) => sum + p.count, 0);
  const prosagogesDisplayRows = Array.from({ length: Math.max(16, prosagogesList.length) }, (_, i) => prosagogesList[i] || null);

  // -------------------------------------------------------------
  // Data calculations for Sheet 2 (Απόδοση Κέντρων)
  // -------------------------------------------------------------
  const aRaw = (shift.stations?.aKentros || []).filter(Boolean);
  const bRaw = (shift.stations?.bKentros || []).filter(Boolean);
  const eRaw = (shift.stations?.eKentros || []).filter(Boolean);
  const akinhtaRaw = (shift.stations?.akinhta || []).filter(a => a && (a.code || a.label));

  const aStations = aRaw.map(code => ({ code, center: 'A' as const }));
  const bStations = bRaw.map(code => ({ code, center: 'B' as const }));
  const eStations = eRaw.map(code => ({ code, center: 'E' as const }));
  const akinhtaStations = akinhtaRaw.map(a => ({ code: a.code || 'ΑΚΙΝΗΤΟ', label: a.label || '', center: 'AKINHTA' as const }));

  const getStationPerf = (code: string) => {
    if (shift.performances[code]) return shift.performances[code];
    const key = Object.keys(shift.performances || {}).find(k => isStationEqual(k, code));
    return key ? shift.performances[key] : undefined;
  };

  const calculateCenterTotals = (stations: { code: string; label?: string }[]) => {
    const totals = {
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

    stations.forEach(st => {
      const p = getStationPerf(st.code);
      if (p) {
        totals.smataKentrou += Number(p.smataKentrou) || 0;
        totals.elegxoiOximaton += Number(p.elegxoiOximaton) || 0;
        totals.elegxoiAtomonImedapoi += Number(p.elegxoiAtomonImedapoi) || 0;
        totals.elegxoiAtomonAllodapoi += Number(p.elegxoiAtomonAllodapoi) || 0;
        totals.prosagogesImedapoi += Number(p.prosagogesImedapoi) || 0;
        totals.prosagogesAllodapoi += Number(p.prosagogesAllodapoi) || 0;
        totals.minyseisGenika += Number(p.minyseisGenika) || 0;
        totals.troxPointSystem += Number(p.troxPointSystem) || 0;
        totals.troxLoipesKliseis += Number(p.troxLoipesKliseis) || 0;
        totals.troxStathmefseis += Number(p.troxStathmefseis) || 0;
        totals.troxMynyseisKOK += Number(p.troxMynyseisKOK) || 0;
        totals.syllipseisListia += Number(p.syllipseisListia) || 0;
        totals.syllipseisArpagiTsantas += Number(p.syllipseisArpagiTsantas) || 0;
        totals.syllipseisOpla += Number(p.syllipseisOpla) || 0;
        totals.syllipseisNarkotika += Number(p.syllipseisNarkotika) || 0;
        totals.syllipseisKlopesDiarrixeis += Number(p.syllipseisKlopesDiarrixeis) || 0;
        totals.syllipseisLoipaAdikimata += Number(p.syllipseisLoipaAdikimata) || 0;
        totals.anevreseisAftokinita += Number(p.anevreseisAftokinita) || 0;
        totals.anevreseisDikyKla += Number(p.anevreseisDikyKla) || 0;
      }
    });

    return totals;
  };

  const totalsCenterA = calculateCenterTotals(aStations);
  const totalsCenterB = calculateCenterTotals(bStations);
  const totalsCenterE = calculateCenterTotals(eStations);
  const totalsAkinhta = calculateCenterTotals(akinhtaStations);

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

  // -------------------------------------------------------------
  // Data calculations for Sheet 3 (Απόδοση COVID)
  // -------------------------------------------------------------
  const covidData = shift.supplementaryStats || ({} as any);
  const diatithemenoiAstynomikoiCount = Number(shift.force.parousa) || 0;
  const diatithemenaMesaCount = aStations.length + bStations.length + eStations.length + akinhtaStations.length;

  // -------------------------------------------------------------
  // Data calculations for Sheet 4 (Συλλήψεις - Ανευρέσεις & Ανάλυση)
  // -------------------------------------------------------------
  const flattenedAutoforaRows: any[] = [];
  shift.autofora.forEach((item) => {
    const cleanCode = (item.stationCode || '').replace(/\/Α$/i, '').trim();
    const isPrev = Boolean(item.isPreviousShift || (item.time && item.time.includes('/')));
    const displayTime = isPrev ? (item.shiftDate || item.time || '') : (item.time || '');

    if (item.arrestees && item.arrestees.length > 0) {
      const groups: { [key: string]: { count: number; nationality: string; offense: string } } = {};
      item.arrestees.forEach((person) => {
        const nat = (person.nationality || 'ΕΛΛΗΝΙΚΗ').trim().toUpperCase() || 'ΕΛΛΗΝΙΚΗ';
        const rawOffense = (person.detailsReason || item.offenseTitle || item.offenseCategory || 'ΚΛΟΠΗ').trim();
        const offense = formatAnalysisOffenseTitle(rawOffense, item.offenseCategory);
        const key = `${nat}___${offense}`;
        if (!groups[key]) {
          groups[key] = { count: 0, nationality: nat, offense };
        }
        groups[key].count += 1;
      });

      Object.values(groups).forEach((grp, gIdx) => {
        flattenedAutoforaRows.push({
          rowKey: `${item.id}-g-${gIdx}`,
          time: displayTime,
          isPreviousShift: isPrev,
          shiftDate: item.shiftDate || (isPrev ? displayTime : undefined),
          stationCode: cleanCode,
          competentDepartment: item.competentDepartment || '',
          arrestCount: grp.count,
          nationality: grp.nationality,
          offenseTitle: grp.offense,
          originalItem: item,
        });
      });
    } else {
      flattenedAutoforaRows.push({
        rowKey: item.id,
        time: displayTime,
        isPreviousShift: isPrev,
        shiftDate: item.shiftDate || (isPrev ? displayTime : undefined),
        stationCode: cleanCode,
        competentDepartment: item.competentDepartment || '',
        arrestCount: item.arrestCount || 1,
        nationality: 'ΕΛΛΗΝΙΚΗ',
        offenseTitle: formatAnalysisOffenseTitle(item.offenseTitle || item.offenseCategory || '', item.offenseCategory),
        originalItem: item,
      });
    }
  });

  const autoforaDisplayRows = Array.from({ length: Math.max(12, flattenedAutoforaRows.length) }, (_, i) => flattenedAutoforaRows[i] || null);
  const vehiclesDisplayRows = Array.from({ length: Math.max(8, shift.recoveredVehicles.length) }, (_, i) => shift.recoveredVehicles[i] || null);

  const getShiftChangeLabel = (): string => "Α' ΑΛΛΑΓΗΣ";

  // Render Table for Centers in Print Sheet 2
  const renderPrintCenterSection = (
    centerTitle: string,
    stationsList: { code: string; label?: string }[],
    totals: any,
    minRows: number = 20
  ) => {
    const totalRowCount = Math.max(stationsList.length, minRows);
    const rows = Array.from({ length: totalRowCount }, (_, index) => stationsList[index] || null);

    return (
      <table className="master-pdf-table w-full text-center border-collapse">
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
          <tr className="master-pdf-header-row">
            <th className="master-pdf-th-title" rowSpan={2}>
              <u>{centerTitle}</u>
            </th>
            <th className="master-pdf-th-vert" rowSpan={2}>
              <div className="master-pdf-vert-text">ΣΗΜΑΤΑ<br/>ΚΕΝΤΡΟΥ</div>
            </th>
            <th className="master-pdf-th-vert" rowSpan={2}>
              <div className="master-pdf-vert-text">ΕΛΕΓΧΟΙ<br/>ΟΧΗΜΑΤΩΝ</div>
            </th>
            <th className="master-pdf-th-group" colSpan={2}>
              <u>ΕΛΕΓΧΟΙ ΑΤΟΜΩΝ</u>
            </th>
            <th className="master-pdf-th-group" colSpan={2}>
              <u>ΠΡΟΣΑΓΩΓΕΣ</u>
            </th>
            <th className="master-pdf-th-vert" rowSpan={2}>
              <div className="master-pdf-vert-text">ΜΗΝΥΣΕΙΣ<br/>ΓΕΝΙΚΑ</div>
            </th>
            <th className="master-pdf-th-group" colSpan={4}>
              <u>ΤΡΟΧΟΝΟΜΙΚΕΣ ΠΑΡΑΒΑΣΕΙΣ</u>
            </th>
            <th className="master-pdf-th-group" colSpan={6}>
              <u>ΣΥΛΛΗΨΕΙΣ</u>
            </th>
            <th className="master-pdf-th-group" colSpan={2}>
              <u>ΑΝΕΥΡΕΣΕΙΣ</u>
            </th>
          </tr>
          <tr className="master-pdf-header-row">
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΗΜΕΔΑΠΟΙ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΑΛΛΟΔΑΠΟΙ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΗΜΕΔΑΠΟΙ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΑΛΛΟΔΑΠΩΝ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">POINT<br/>SYSTEM</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΛΟΙΠΕΣ<br/>ΚΛΗΣΕΙΣ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΣΤΑΘΜΕΥΣΕΙΣ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΜΗΝΥΣΕΙΣ<br/>Κ.Ο.Κ.</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΛΗΣΤΕΙΑ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text leading-tight">ΑΡΠΑΓΗ<br/>ΤΣΑΝΤΑΣ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΟΠΛΑ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΝΑΡΚΩΤΙΚΑ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text leading-tight">ΚΛΟΠΕΣ -<br/>ΔΙΑΡΡΗΞΕΙΣ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΛΟΙΠΑ<br/>ΑΥΤΟΦΩΡΑ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΙΧΕ-ΙΧΦ</div></th>
            <th className="master-pdf-th-vert"><div className="master-pdf-vert-text">ΔΙΚΥΚΛΑ</div></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((st, idx) => {
            if (!st) {
              return (
                <tr key={`empty-${centerTitle}-${idx}`} className="master-pdf-row master-pdf-empty-row">
                  <td className="master-pdf-td-code">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                  <td className="master-pdf-td">&nbsp;</td>
                </tr>
              );
            }

            const p = getStationPerf(st.code);
            return (
              <tr key={`st-${centerTitle}-${st.code}-${idx}`} className="master-pdf-row">
                <td className="master-pdf-td-code font-bold">
                  <span className="whitespace-nowrap inline-block">{st.code}</span>
                  {st.label && <span className="master-pdf-td-label block truncate">{st.label}</span>}
                </td>
                <td className="master-pdf-td">{p?.smataKentrou || ''}</td>
                <td className="master-pdf-td">{p?.elegxoiOximaton || ''}</td>
                <td className="master-pdf-td">{p?.elegxoiAtomonImedapoi || ''}</td>
                <td className="master-pdf-td">{p?.elegxoiAtomonAllodapoi || ''}</td>
                <td className="master-pdf-td">{p?.prosagogesImedapoi || ''}</td>
                <td className="master-pdf-td">{p?.prosagogesAllodapoi || ''}</td>
                <td className="master-pdf-td">{p?.minyseisGenika || ''}</td>
                <td className="master-pdf-td">{p?.troxPointSystem || ''}</td>
                <td className="master-pdf-td">{p?.troxLoipesKliseis || ''}</td>
                <td className="master-pdf-td">{p?.troxStathmefseis || ''}</td>
                <td className="master-pdf-td">{p?.troxMynyseisKOK || ''}</td>
                <td className="master-pdf-td">{p?.syllipseisListia || ''}</td>
                <td className="master-pdf-td">{p?.syllipseisArpagiTsantas || ''}</td>
                <td className="master-pdf-td">{p?.syllipseisOpla || ''}</td>
                <td className="master-pdf-td">{p?.syllipseisNarkotika || ''}</td>
                <td className="master-pdf-td">{p?.syllipseisKlopesDiarrixeis || ''}</td>
                <td className="master-pdf-td">{p?.syllipseisLoipaAdikimata || ''}</td>
                <td className="master-pdf-td">{p?.anevreseisAftokinita || ''}</td>
                <td className="master-pdf-td">{p?.anevreseisDikyKla || ''}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="master-pdf-total-row">
            <td className="master-pdf-td-code font-black whitespace-nowrap">ΣΥΝΟΛΟ</td>
            <td className="master-pdf-td">{totals.smataKentrou || ''}</td>
            <td className="master-pdf-td">{totals.elegxoiOximaton || ''}</td>
            <td className="master-pdf-td">{totals.elegxoiAtomonImedapoi || ''}</td>
            <td className="master-pdf-td">{totals.elegxoiAtomonAllodapoi || ''}</td>
            <td className="master-pdf-td">{totals.prosagogesImedapoi || ''}</td>
            <td className="master-pdf-td">{totals.prosagogesAllodapoi || ''}</td>
            <td className="master-pdf-td">{totals.minyseisGenika || ''}</td>
            <td className="master-pdf-td">{totals.troxPointSystem || ''}</td>
            <td className="master-pdf-td">{totals.troxLoipesKliseis || ''}</td>
            <td className="master-pdf-td">{totals.troxStathmefseis || ''}</td>
            <td className="master-pdf-td">{totals.troxMynyseisKOK || ''}</td>
            <td className="master-pdf-td">{totals.syllipseisListia || ''}</td>
            <td className="master-pdf-td">{totals.syllipseisArpagiTsantas || ''}</td>
            <td className="master-pdf-td">{totals.syllipseisOpla || ''}</td>
            <td className="master-pdf-td">{totals.syllipseisNarkotika || ''}</td>
            <td className="master-pdf-td">{totals.syllipseisKlopesDiarrixeis || ''}</td>
            <td className="master-pdf-td">{totals.syllipseisLoipaAdikimata || ''}</td>
            <td className="master-pdf-td">{totals.anevreseisAftokinita || ''}</td>
            <td className="master-pdf-td">{totals.anevreseisDikyKla || ''}</td>
          </tr>
        </tfoot>
      </table>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto animate-fadeIn">
      {/* Master 4-Sheet Print CSS Engine */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 4mm 5mm;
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
          #master-full-shift-print-container, #master-full-shift-print-container * {
            visibility: visible !important;
            color: #000000 !important;
            border-color: #000000 !important;
          }
          .no-print, .print\\:hidden, button {
            display: none !important;
            visibility: hidden !important;
          }
          #master-full-shift-print-container {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }

          /* Exact Sheet Page-Break Sequence */
          .master-sheet {
            width: 100% !important;
            height: auto !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            box-sizing: border-box !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          /* Sheet 1: Προσαγωγές (1 σελίδα μόνο μπροστά όψη) */
          .master-sheet-1 {
            page-break-before: avoid !important;
            break-before: avoid !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
          }

          /* Sheet 2: Απόδοση Κέντρων (Εμπρός: Α&Β, Πίσω: Ε&Ακίνητα&Σύνολα) */
          .master-sheet-2-front {
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
          }
          .master-sheet-2-back {
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
          }

          /* Sheet 3: Απόδοση COVID (1 σελίδα μόνη της) */
          .master-sheet-3-covid {
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
            width: 200mm !important;
            height: 289mm !important;
            position: relative !important;
            overflow: hidden !important;
          }
          .master-sheet-3-rotator {
            width: 275mm !important;
            height: 190mm !important;
            position: absolute !important;
            top: 8mm !important;
            left: 6mm !important;
            transform-origin: top left !important;
            transform: rotate(90deg) translateY(-100%) !important;
            box-sizing: border-box !important;
          }

          /* Sheet 4: Συλλήψεις - Ανευρέσεις (Εμπρός: Δύναμη, Πίσω: Ανάλυση) */
          .master-sheet-4-front {
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
          }
          .master-sheet-4-back {
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }

          /* Master Table Styles */
          .master-pdf-table {
            width: 100% !important;
            border-collapse: collapse !important;
            border: 1.2px solid #000 !important;
            margin-bottom: 3px !important;
            font-size: 10px !important;
            line-height: 1.1 !important;
            text-align: center !important;
            table-layout: fixed !important;
          }
          .master-pdf-table th, .master-pdf-table td {
            text-align: center !important;
            vertical-align: middle !important;
            color: #000000 !important;
          }
          .master-pdf-header-row th {
            background-color: #ffffff !important;
            color: #000000 !important;
            font-weight: 900 !important;
            border: 1px solid #000 !important;
            padding: 1px 0.5px !important;
          }
          .master-pdf-th-title {
            font-size: 11.5px !important;
            font-weight: 900 !important;
            white-space: nowrap !important;
          }
          .master-pdf-th-group {
            background-color: #bfbfbf !important;
            color: #000000 !important;
            font-size: 9.5px !important;
            font-weight: 900 !important;
            padding: 1.5px 0.5px !important;
            border: 1px solid #000 !important;
          }
          .master-pdf-th-vert {
            height: 74px !important;
            max-height: 78px !important;
            padding: 1px 0 !important;
          }
          .master-pdf-vert-text {
            writing-mode: vertical-rl !important;
            transform: rotate(180deg) !important;
            white-space: normal !important;
            font-size: 9.5px !important;
            font-weight: 900 !important;
            line-height: 1.05 !important;
            text-align: center !important;
            margin: 0 auto !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 100% !important;
            max-height: 72px !important;
            height: 100% !important;
          }
          .master-pdf-row td {
            border: 1px solid #000 !important;
            padding: 1px 0.5px !important;
            font-size: 10px !important;
            font-weight: 800 !important;
            min-height: 12px !important;
          }
          .master-pdf-empty-row td {
            height: 12px !important;
          }
          .master-pdf-td-code {
            font-weight: 900 !important;
            font-size: 10.5px !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: clip !important;
          }
          .master-pdf-td-label {
            font-size: 7.5px !important;
            font-weight: 700 !important;
            white-space: nowrap !important;
          }
          .master-pdf-td {
            font-weight: 800 !important;
            font-size: 10px !important;
          }
          .master-pdf-total-row td {
            background-color: #f2f2f2 !important;
            font-weight: 900 !important;
            border: 1.2px solid #000 !important;
            padding: 1.5px 0.5px !important;
            font-size: 10.5px !important;
          }
          .master-pdf-top-banner {
            border: 1.2px solid #000 !important;
            background-color: #ffffff !important;
            margin-bottom: 3px !important;
          }
          .master-pdf-top-title {
            background-color: #cfe2f3 !important;
            border-bottom: 1.2px solid #000 !important;
            padding: 4px 0 !important;
            font-weight: 900 !important;
            font-size: 14px !important;
            text-align: center !important;
            letter-spacing: 0.5px !important;
            color: #000000 !important;
          }
          .master-pdf-top-shift-row {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 12px !important;
            padding: 3px 8px !important;
            background-color: #ffffff !important;
            font-weight: 900 !important;
            font-size: 12px !important;
          }
          .master-pdf-signatures-box {
            margin-top: 10px !important;
            font-size: 9px !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .master-pdf-signatures-box * {
            color: #000000 !important;
            stroke: #000000 !important;
          }
          .master-pdf-supp-table {
            width: 100% !important;
            border-collapse: collapse !important;
            border: 1.5px solid #000 !important;
            table-layout: fixed !important;
          }
          .master-pdf-supp-th-group {
            background-color: #ffffff !important;
            font-size: 8px !important;
            font-weight: 900 !important;
            text-align: center !important;
            padding: 2px 0.5px !important;
            border: 1px solid #000 !important;
          }
          .master-pdf-supp-th-col {
            padding: 1.5px 0.2px !important;
            background-color: #ffffff !important;
            text-align: center !important;
            border: 1px solid #000 !important;
            font-size: 7px !important;
            font-weight: 900 !important;
            word-break: break-word !important;
          }
          .master-pdf-supp-val {
            height: 38px !important;
            font-size: 12px !important;
            font-weight: 900 !important;
            text-align: center !important;
            border: 1px solid #000 !important;
            font-family: monospace !important;
          }
        }
      `}</style>

      {/* Modal Shell */}
      <div className="bg-slate-900 border border-white/20 rounded-3xl max-w-5xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header Ribbon (Non-Printable) */}
        <div className="bg-slate-950 px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-blue-950/60 border border-white/20">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-white tracking-wide flex items-center gap-2">
                <span>ΠΛΗΡΗΣ ΕΚΤΥΠΩΣΗ ΒΑΡΔΙΑΣ</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-mono border border-emerald-400/30">
                  4 Φύλλα / 6 Σελίδες
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                1ο Φύλλο: Προσαγωγές (Μονής Όψης) • 2ο: Απόδοση Α-Β / Ε-Ακίνητα • 3ο: Απόδοση COVID • 4ο: Συλλήψεις / Ανάλυση
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white rounded-xl text-xs font-black transition shadow-xl shadow-blue-950/60 border border-white/20 cursor-pointer active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Εκτύπωση Βάρδιας</span>
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-white rounded-xl hover:bg-white/10 font-bold transition text-base cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Preview Selector Tabs */}
        <div className="bg-slate-950/80 px-5 py-2.5 border-b border-white/10 flex items-center gap-2 overflow-x-auto text-xs no-scrollbar no-print">
          <button
            onClick={() => setActivePreviewTab('ALL')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 ${
              activePreviewTab === 'ALL'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            Όλα τα Φύλλα (1-4)
          </button>
          <button
            onClick={() => setActivePreviewTab('SHEET_1')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activePreviewTab === 'SHEET_1'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            1ο Φύλλο: Προσαγωγές
          </button>
          <button
            onClick={() => setActivePreviewTab('SHEET_2')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activePreviewTab === 'SHEET_2'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            2ο Φύλλο: Απόδοση Κέντρων (Α-Β / Ε)
          </button>
          <button
            onClick={() => setActivePreviewTab('SHEET_3')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activePreviewTab === 'SHEET_3'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Biohazard className="w-3.5 h-3.5" />
            3ο Φύλλο: Απόδοση COVID
          </button>
          <button
            onClick={() => setActivePreviewTab('SHEET_4')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activePreviewTab === 'SHEET_4'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            4ο Φύλλο: Συλλήψεις / Ανάλυση
          </button>
        </div>

        {/* Printable & Interactive Preview Scroll Area */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-950/60 flex-1 space-y-6">
          <div id="master-full-shift-print-container" className="space-y-6 print:space-y-0">
            {/* ========================================================================= */}
            {/* 1ο ΦΥΛΛΟ (ΣΕΛΙΔΑ 1): ΠΡΟΣΑΓΩΓΕΣ (ΜΟΝΟ ΜΠΡΟΣΤΑ ΟΨΗ)                       */}
            {/* ========================================================================= */}
            <div className={`master-sheet master-sheet-1 bg-white text-black p-5 sm:p-7 rounded-xl shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 print:m-0 ${
              activePreviewTab === 'ALL' || activePreviewTab === 'SHEET_1' ? 'block' : 'hidden print:block'
            }`}>
              <div className="text-center pb-2 mb-3 border-b-2 border-black">
                <div className="text-[11px] font-bold tracking-wider">
                  ΕΛΛΗΝΙΚΗ ΑΣΤΥΝΟΜΙΑ • ΔΙΕΥΘΥΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ
                </div>
                <div className="text-[13px] font-black uppercase tracking-wide mt-0.5">
                  Α' ΥΠΟΔΙΕΥΘΥΝΣΗ ΠΕΡΙΠΟΛΙΚΩΝ • Α' ΑΛΛΑΓΗ
                </div>
                <div className="text-[15px] font-black underline mt-1">
                  ΠΡΟΣΑΓΩΓΕΣ ΑΤΟΜΩΝ
                </div>
                <div className="flex justify-between items-center text-[11px] font-bold mt-2 px-1">
                  <span>ΗΜΕΡΟΜΗΝΙΑ: <strong className="font-mono">{shift.date}</strong></span>
                  <span>ΩΡΕΣ: <strong className="font-mono">{shift.timeRange}</strong></span>
                  <span>ΠΑΡΟΥΣΑ: <strong className="font-mono">{shift.force.parousa}</strong></span>
                </div>
              </div>

              {/* Prosagoges Table */}
              <table className="w-full border-collapse border-2 border-black text-[11px] font-sans">
                <thead>
                  <tr className="bg-[#f0f0f0] text-center font-black">
                    <th className="border border-black p-1 w-10">Α/Α</th>
                    <th className="border border-black p-1 w-14">ΩΡΑ</th>
                    <th className="border border-black p-1 w-20">ΣΤΑΘΜΟΣ</th>
                    <th className="border border-black p-1">ΤΜΗΜΑ</th>
                    <th className="border border-black p-1 w-16">ΑΡΙΘΜΟΣ</th>
                    <th className="border border-black p-1 w-24">ΚΑΤΗΓΟΡΙΑ</th>
                    <th className="border border-black p-1 w-28">ΕΘΝΙΚΟΤΗΤΑ</th>
                    <th className="border border-black p-1">ΠΑΡΑΤΗΡΗΣΕΙΣ / ΑΙΤΙΑ</th>
                  </tr>
                </thead>
                <tbody>
                  {prosagogesDisplayRows.map((p, idx) => {
                    if (!p) {
                      return (
                        <tr key={`p-empty-${idx}`} className="h-6 text-[11px]">
                          <td className="border border-black p-1 text-center font-mono">{idx + 1}</td>
                          <td className="border border-black p-1 text-center font-mono">&nbsp;</td>
                          <td className="border border-black p-1 text-center font-bold">&nbsp;</td>
                          <td className="border border-black p-1">&nbsp;</td>
                          <td className="border border-black p-1 text-center font-mono">&nbsp;</td>
                          <td className="border border-black p-1 text-center">&nbsp;</td>
                          <td className="border border-black p-1 text-center">&nbsp;</td>
                          <td className="border border-black p-1">&nbsp;</td>
                        </tr>
                      );
                    }
                    return (
                      <tr key={`p-${p.id || idx}`} className="h-6 text-[11px]">
                        <td className="border border-black p-1 text-center font-mono">{idx + 1}</td>
                        <td className="border border-black p-1 text-center font-mono font-bold">{p.time}</td>
                        <td className="border border-black p-1 text-center font-bold">{p.stationCode}</td>
                        <td className="border border-black p-1 text-center font-semibold">{p.department}</td>
                        <td className="border border-black p-1 text-center font-mono font-bold">{p.count}</td>
                        <td className="border border-black p-1 text-center font-bold">{p.category}</td>
                        <td className="border border-black p-1 text-center">{p.nationality}</td>
                        <td className="border border-black p-1 text-left px-2">{p.remarks || '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-[#f0f0f0] font-black text-[12px] border-t-2 border-black">
                    <td colSpan={4} className="border border-black p-1.5 text-right font-black">
                      ΓΕΝΙΚΟ ΣΥΝΟΛΟ ΠΡΟΣΑΓΩΓΩΝ:
                    </td>
                    <td className="border border-black p-1.5 text-center font-mono text-sm font-black">
                      {totalProsagoges}
                    </td>
                    <td colSpan={3} className="border border-black p-1.5 text-center text-xs font-bold">
                      Ημεδαποί: <strong className="font-mono">{imedapoiProsagogesCount}</strong> | Αλλοδαποί: <strong className="font-mono">{allodapoiProsagogesCount}</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Signatures */}
              <div className="mt-8 pt-3 flex justify-between items-start text-center font-bold text-xs uppercase">
                <div className="w-5/12 flex flex-col items-center">
                  <span className="text-sm tracking-wider font-extrabold">-Ο-</span>
                  <span className="mt-0.5 tracking-wide font-extrabold">ΓΡΑΜΜΑΤΕΑΣ {getShiftChangeLabel()}</span>
                  <div className="h-14 w-44 flex items-center justify-center my-0.5">
                    <SecretarySignatureSVG className="w-44 h-14" />
                  </div>
                  <span className="font-extrabold text-[12px] text-black">ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ</span>
                  <span className="font-extrabold text-[11px] text-black">ΑΡΧΙΦΥΛΑΚΑΣ</span>
                </div>

                <div className="w-5/12 flex flex-col items-center">
                  <span className="text-sm tracking-wider font-extrabold">-Ο-</span>
                  <span className="mt-0.5 tracking-wide font-extrabold">ΠΡΟΪΣΤΑΜΕΝΟΣ {getShiftChangeLabel()}</span>
                  <div className="h-14 w-44 flex items-center justify-center my-0.5">
                    <SupervisorSignatureSVG className="w-44 h-14" />
                  </div>
                  <span className="font-extrabold text-[12px] text-black">ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ</span>
                  <span className="font-extrabold text-[11px] text-black">Υ/Β</span>
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* 2ο ΦΥΛΛΟ - ΕΜΠΡΟΣ (ΣΕΛΙΔΑ 2): ΑΠΟΔΟΣΗ Α' & Β' ΚΕΝΤΡΟ                     */}
            {/* ========================================================================= */}
            <div className={`master-sheet master-sheet-2-front bg-white text-black p-5 sm:p-7 rounded-xl shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 print:m-0 ${
              activePreviewTab === 'ALL' || activePreviewTab === 'SHEET_2' ? 'block' : 'hidden print:block'
            }`}>
              <div className="master-pdf-top-banner">
                <div className="master-pdf-top-title">Α΄ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ ΑΥΤΟΚΙΝΗΤΩΝ</div>
                <div className="master-pdf-top-shift-row">
                  <span>ΑΠΟΔΟΣΗ ΒΑΡΔΙΑΣ:</span>
                  <span className="bg-[#fef08a] px-3 py-0.5 border border-black/30 font-black font-mono">{shift.timeRange}</span>
                  <span>ΤΗΣ</span>
                  <span className="bg-[#fef08a] px-3 py-0.5 border border-black/30 font-black font-mono">{shift.date}</span>
                </div>
              </div>

              {/* 1. Α' Κέντρο Table */}
              {renderPrintCenterSection("Α' ΚΕΝΤΡΟ", aStations, totalsCenterA, Math.max(20, aStations.length))}

              {/* 2. Β' Κέντρο Table */}
              {renderPrintCenterSection("Β' ΚΕΝΤΡΟ", bStations, totalsCenterB, Math.max(20, bStations.length))}
            </div>

            {/* ========================================================================= */}
            {/* 2ο ΦΥΛΛΟ - ΠΙΣΩ (ΣΕΛΙΔΑ 3): Ε' ΚΕΝΤΡΟ, ΑΚΙΝΗΤΑ, ΣΥΝΟΛΑ & ΥΠΟΓΡΑΦΕΣ       */}
            {/* ========================================================================= */}
            <div className={`master-sheet master-sheet-2-back bg-white text-black p-5 sm:p-7 rounded-xl shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 print:m-0 ${
              activePreviewTab === 'ALL' || activePreviewTab === 'SHEET_2' ? 'block' : 'hidden print:block'
            }`}>
              {/* 1. Ε' Κέντρο Table */}
              {renderPrintCenterSection("Ε' ΚΕΝΤΡΟ", eStations, totalsCenterE, Math.max(20, eStations.length))}

              {/* 2. Ακίνητα Table */}
              {renderPrintCenterSection("ΑΚΙΝΗΤΑ", akinhtaStations, totalsAkinhta, Math.max(5, akinhtaStations.length))}

              {/* 3. Συγκεντρωτικός Πίνακας Συνόλων */}
              <table className="master-pdf-table w-full text-center border-collapse">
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
                  <tr className="master-pdf-row">
                    <td className="master-pdf-td-code font-black whitespace-nowrap">Α'</td>
                    <td className="master-pdf-td">{totalsCenterA.smataKentrou}</td>
                    <td className="master-pdf-td">{totalsCenterA.elegxoiOximaton}</td>
                    <td className="master-pdf-td">{totalsCenterA.elegxoiAtomonImedapoi}</td>
                    <td className="master-pdf-td">{totalsCenterA.elegxoiAtomonAllodapoi}</td>
                    <td className="master-pdf-td">{totalsCenterA.prosagogesImedapoi}</td>
                    <td className="master-pdf-td">{totalsCenterA.prosagogesAllodapoi}</td>
                    <td className="master-pdf-td">{totalsCenterA.minyseisGenika}</td>
                    <td className="master-pdf-td">{totalsCenterA.troxPointSystem}</td>
                    <td className="master-pdf-td">{totalsCenterA.troxLoipesKliseis}</td>
                    <td className="master-pdf-td">{totalsCenterA.troxStathmefseis}</td>
                    <td className="master-pdf-td">{totalsCenterA.troxMynyseisKOK}</td>
                    <td className="master-pdf-td">{totalsCenterA.syllipseisListia}</td>
                    <td className="master-pdf-td">{totalsCenterA.syllipseisArpagiTsantas}</td>
                    <td className="master-pdf-td">{totalsCenterA.syllipseisOpla}</td>
                    <td className="master-pdf-td">{totalsCenterA.syllipseisNarkotika}</td>
                    <td className="master-pdf-td">{totalsCenterA.syllipseisKlopesDiarrixeis}</td>
                    <td className="master-pdf-td">{totalsCenterA.syllipseisLoipaAdikimata}</td>
                    <td className="master-pdf-td">{totalsCenterA.anevreseisAftokinita}</td>
                    <td className="master-pdf-td">{totalsCenterA.anevreseisDikyKla}</td>
                  </tr>
                  <tr className="master-pdf-row">
                    <td className="master-pdf-td-code font-black whitespace-nowrap">Β'</td>
                    <td className="master-pdf-td">{totalsCenterB.smataKentrou}</td>
                    <td className="master-pdf-td">{totalsCenterB.elegxoiOximaton}</td>
                    <td className="master-pdf-td">{totalsCenterB.elegxoiAtomonImedapoi}</td>
                    <td className="master-pdf-td">{totalsCenterB.elegxoiAtomonAllodapoi}</td>
                    <td className="master-pdf-td">{totalsCenterB.prosagogesImedapoi}</td>
                    <td className="master-pdf-td">{totalsCenterB.prosagogesAllodapoi}</td>
                    <td className="master-pdf-td">{totalsCenterB.minyseisGenika}</td>
                    <td className="master-pdf-td">{totalsCenterB.troxPointSystem}</td>
                    <td className="master-pdf-td">{totalsCenterB.troxLoipesKliseis}</td>
                    <td className="master-pdf-td">{totalsCenterB.troxStathmefseis}</td>
                    <td className="master-pdf-td">{totalsCenterB.troxMynyseisKOK}</td>
                    <td className="master-pdf-td">{totalsCenterB.syllipseisListia}</td>
                    <td className="master-pdf-td">{totalsCenterB.syllipseisArpagiTsantas}</td>
                    <td className="master-pdf-td">{totalsCenterB.syllipseisOpla}</td>
                    <td className="master-pdf-td">{totalsCenterB.syllipseisNarkotika}</td>
                    <td className="master-pdf-td">{totalsCenterB.syllipseisKlopesDiarrixeis}</td>
                    <td className="master-pdf-td">{totalsCenterB.syllipseisLoipaAdikimata}</td>
                    <td className="master-pdf-td">{totalsCenterB.anevreseisAftokinita}</td>
                    <td className="master-pdf-td">{totalsCenterB.anevreseisDikyKla}</td>
                  </tr>
                  <tr className="master-pdf-row">
                    <td className="master-pdf-td-code font-black whitespace-nowrap">Ε'</td>
                    <td className="master-pdf-td">{totalsCenterE.smataKentrou}</td>
                    <td className="master-pdf-td">{totalsCenterE.elegxoiOximaton}</td>
                    <td className="master-pdf-td">{totalsCenterE.elegxoiAtomonImedapoi}</td>
                    <td className="master-pdf-td">{totalsCenterE.elegxoiAtomonAllodapoi}</td>
                    <td className="master-pdf-td">{totalsCenterE.prosagogesImedapoi}</td>
                    <td className="master-pdf-td">{totalsCenterE.prosagogesAllodapoi}</td>
                    <td className="master-pdf-td">{totalsCenterE.minyseisGenika}</td>
                    <td className="master-pdf-td">{totalsCenterE.troxPointSystem}</td>
                    <td className="master-pdf-td">{totalsCenterE.troxLoipesKliseis}</td>
                    <td className="master-pdf-td">{totalsCenterE.troxStathmefseis}</td>
                    <td className="master-pdf-td">{totalsCenterE.troxMynyseisKOK}</td>
                    <td className="master-pdf-td">{totalsCenterE.syllipseisListia}</td>
                    <td className="master-pdf-td">{totalsCenterE.syllipseisArpagiTsantas}</td>
                    <td className="master-pdf-td">{totalsCenterE.syllipseisOpla}</td>
                    <td className="master-pdf-td">{totalsCenterE.syllipseisNarkotika}</td>
                    <td className="master-pdf-td">{totalsCenterE.syllipseisKlopesDiarrixeis}</td>
                    <td className="master-pdf-td">{totalsCenterE.syllipseisLoipaAdikimata}</td>
                    <td className="master-pdf-td">{totalsCenterE.anevreseisAftokinita}</td>
                    <td className="master-pdf-td">{totalsCenterE.anevreseisDikyKla}</td>
                  </tr>
                  <tr className="master-pdf-row">
                    <td className="master-pdf-td-code font-black whitespace-nowrap">ΑΚΙΝΗΤΑ</td>
                    <td className="master-pdf-td">{totalsAkinhta.smataKentrou}</td>
                    <td className="master-pdf-td">{totalsAkinhta.elegxoiOximaton}</td>
                    <td className="master-pdf-td">{totalsAkinhta.elegxoiAtomonImedapoi}</td>
                    <td className="master-pdf-td">{totalsAkinhta.elegxoiAtomonAllodapoi}</td>
                    <td className="master-pdf-td">{totalsAkinhta.prosagogesImedapoi}</td>
                    <td className="master-pdf-td">{totalsAkinhta.prosagogesAllodapoi}</td>
                    <td className="master-pdf-td">{totalsAkinhta.minyseisGenika}</td>
                    <td className="master-pdf-td">{totalsAkinhta.troxPointSystem}</td>
                    <td className="master-pdf-td">{totalsAkinhta.troxLoipesKliseis}</td>
                    <td className="master-pdf-td">{totalsAkinhta.troxStathmefseis}</td>
                    <td className="master-pdf-td">{totalsAkinhta.troxMynyseisKOK}</td>
                    <td className="master-pdf-td">{totalsAkinhta.syllipseisListia}</td>
                    <td className="master-pdf-td">{totalsAkinhta.syllipseisArpagiTsantas}</td>
                    <td className="master-pdf-td">{totalsAkinhta.syllipseisOpla}</td>
                    <td className="master-pdf-td">{totalsAkinhta.syllipseisNarkotika}</td>
                    <td className="master-pdf-td">{totalsAkinhta.syllipseisKlopesDiarrixeis}</td>
                    <td className="master-pdf-td">{totalsAkinhta.syllipseisLoipaAdikimata}</td>
                    <td className="master-pdf-td">{totalsAkinhta.anevreseisAftokinita}</td>
                    <td className="master-pdf-td">{totalsAkinhta.anevreseisDikyKla}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className="master-pdf-total-row">
                    <td className="master-pdf-td-code font-black whitespace-nowrap">ΓΕΝΙΚΟ ΣΥΝΟΛΟ</td>
                    <td className="master-pdf-td">{grandTotals.smataKentrou}</td>
                    <td className="master-pdf-td">{grandTotals.elegxoiOximaton}</td>
                    <td className="master-pdf-td">{grandTotals.elegxoiAtomonImedapoi}</td>
                    <td className="master-pdf-td">{grandTotals.elegxoiAtomonAllodapoi}</td>
                    <td className="master-pdf-td">{grandTotals.prosagogesImedapoi}</td>
                    <td className="master-pdf-td">{grandTotals.prosagogesAllodapoi}</td>
                    <td className="master-pdf-td">{grandTotals.minyseisGenika}</td>
                    <td className="master-pdf-td">{grandTotals.troxPointSystem}</td>
                    <td className="master-pdf-td">{grandTotals.troxLoipesKliseis}</td>
                    <td className="master-pdf-td">{grandTotals.troxStathmefseis}</td>
                    <td className="master-pdf-td">{grandTotals.troxMynyseisKOK}</td>
                    <td className="master-pdf-td">{grandTotals.syllipseisListia}</td>
                    <td className="master-pdf-td">{grandTotals.syllipseisArpagiTsantas}</td>
                    <td className="master-pdf-td">{grandTotals.syllipseisOpla}</td>
                    <td className="master-pdf-td">{grandTotals.syllipseisNarkotika}</td>
                    <td className="master-pdf-td">{grandTotals.syllipseisKlopesDiarrixeis}</td>
                    <td className="master-pdf-td">{grandTotals.syllipseisLoipaAdikimata}</td>
                    <td className="master-pdf-td">{grandTotals.anevreseisAftokinita}</td>
                    <td className="master-pdf-td">{grandTotals.anevreseisDikyKla}</td>
                  </tr>
                </tfoot>
              </table>

              {/* Signatures */}
              <div className="master-pdf-signatures-box">
                <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '9px', marginBottom: '12px' }}>
                  ΑΘΗΝΑ, {shift.date}
                </div>
                <table style={{ width: '100%', border: 'none', borderCollapse: 'collapse', textAlign: 'center' }}>
                  <tbody>
                    <tr>
                      <td style={{ width: '50%', verticalAlign: 'top', border: 'none' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '8.5px', marginBottom: '2px' }}>-Ο-</div>
                        <div style={{ fontWeight: 'bold', fontSize: '9px', marginBottom: '4px' }}>ΓΡΑΜΜΑΤΕΑΣ {getShiftChangeLabel()}</div>
                        <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                          <SecretarySignatureSVG className="w-44 h-14 text-black" />
                        </div>
                        <div style={{ fontWeight: 'bold', fontSize: '8.5px', marginTop: '3px' }}>ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ</div>
                        <div style={{ fontWeight: 'bold', fontSize: '8px' }}>ΑΡΧΙΦΥΛΑΚΑΣ</div>
                      </td>
                      <td style={{ width: '50%', verticalAlign: 'top', border: 'none' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '8.5px', marginBottom: '2px' }}>-Ο-</div>
                        <div style={{ fontWeight: 'bold', fontSize: '9px', marginBottom: '4px' }}>ΠΡΟΪΣΤΑΜΕΝΟΣ {getShiftChangeLabel()}</div>
                        <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                          <SupervisorSignatureSVG className="w-44 h-14 text-black" />
                        </div>
                        <div style={{ fontWeight: 'bold', fontSize: '8.5px', marginTop: '3px' }}>ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ</div>
                        <div style={{ fontWeight: 'bold', fontSize: '8px' }}>Υ/Β</div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* 3ο ΦΥΛΛΟ (ΣΕΛΙΔΑ 4): ΑΠΟΔΟΣΗ COVID (ΜΟΝΗ ΤΗΣ)                             */}
            {/* ========================================================================= */}
            <div className={`master-sheet master-sheet-3-covid bg-white text-black p-5 rounded-xl shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 print:m-0 ${
              activePreviewTab === 'ALL' || activePreviewTab === 'SHEET_3' ? 'block' : 'hidden print:block'
            }`}>
              <div className="master-sheet-3-rotator">
                <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ textAlign: 'left', fontSize: '10px', fontWeight: 'bold', lineHeight: '1.45', color: '#000' }}>
                    <div>ΗΜΕΡΟΜΗΝΙΑ&nbsp;&nbsp;:&nbsp;&nbsp;<span style={{ fontWeight: '900', fontFamily: 'monospace' }}>{shift.date}</span></div>
                    <div>ΑΛΛΑΓΗ&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;:&nbsp;&nbsp;<span style={{ fontWeight: '900', fontFamily: 'monospace' }}>{getShiftChangeLabel()}</span></div>
                    <div>ΩΡΑΡΙΟ&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;:&nbsp;&nbsp;<span style={{ fontWeight: '900', fontFamily: 'monospace' }}>{shift.timeRange}</span></div>
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '14px' }}>
                  <div style={{ fontWeight: '900', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.4px', color: '#000' }}>
                    ΣΥΜΠΛΗΡΩΜΑΤΙΚΑ ΣΤΟΙΧΕΙΑ ΣΤΗΝ ΑΠΟΔΟΣΗ - ΔΡΑΣΤΗΡΙΟΤΗΤΑ
                  </div>
                  <div style={{ fontSize: '9px', color: '#000', marginTop: '2px', fontStyle: 'italic' }}>
                    (να προσκομίζεται μαζί με την ΑΠΟΔΟΣΗ - ΔΡΑΣΤΗΡΙΟΤΗΤΑ στο Γρ. Πληροφορικής/Άμεσης Δράσης)
                  </div>
                </div>

                <table className="master-pdf-supp-table">
                  <thead>
                    <tr>
                      <th colSpan={3} className="master-pdf-supp-th-group">Α) ΓΕΝΙΚΑ ΣΤΟΙΧΕΙΑ</th>
                      <th colSpan={3} className="master-pdf-supp-th-group">Β) ΔΡΑΣΤΗΡΙΟΤΗΤΑ</th>
                      <th colSpan={4} className="master-pdf-supp-th-group">Γ) ΔΙΑΤΑΡΑΞΗ</th>
                      <th colSpan={1} className="master-pdf-supp-th-group">Δ. Κ.Ο.Κ.</th>
                      <th colSpan={7} className="master-pdf-supp-th-group">Ε) ΕΛΕΓΧΟΣ ΕΦΑΡΜΟΓΗΣ ΜΕΤΡΩΝ COVID19</th>
                    </tr>
                    <tr>
                      <th rowSpan={2} className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΑΡΙΘΜΟΣ<br/>ΠΡΑΓΜΑΤΟ-<br/>ΠΟΙΗΘΕΝΤΩΝ</th>
                      <th rowSpan={2} className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΑΡΙΘΜΟΣ<br/>ΔΙΑΤΙΘΕΜΕΝΩΝ<br/>ΑΣΤΥΝΟΜΙΚΩΝ</th>
                      <th rowSpan={2} className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΑΡΙΘΜΟΣ<br/>ΔΙΑΤΙΘΕΜΕΝΩΝ<br/>ΜΕΣΩΝ</th>
                      <th colSpan={2} className="master-pdf-supp-th-group">ΣΥΛΛΗΨΕΙΣ ΑΤΟΜΩΝ ΣΤΑ Μ.Μ.Μ.<br/><u>(ΠΟΡΤΟΦΟΛΑΔΕΣ)</u></th>
                      <th rowSpan={2} className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΑΡΙΘΜΟΣ<br/>ΕΛΕΓΧΩΝ<br/>ΚΑΤΑΣΤ/ΤΩΝ<br/><u>(ΓΕΝΙΚΑ)</u></th>
                      <th rowSpan={2} className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΑΡΙΘΜΟΣ<br/>ΕΛΕΓΧΩΝ<br/>ΓΙΑ<br/>ΔΙΑΤΑΡΑΞΗ</th>
                      <th colSpan={2} className="master-pdf-supp-th-group">ΑΡΙΘΜΟΣ<br/>ΒΕΒΑΙΩΘΕΙΣΩΝ<br/>ΠΑΡΑΒΑΣΕΩΝ ΓΙΑ<br/>ΔΙΑΤΑΡΑΞΗ</th>
                      <th rowSpan={2} className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΑΡΙΘΜΟΣ<br/>ΣΦΡΑΓΙΣΕΩΝ<br/>ΚΑΤΑΣΤΗΜΑΤΩΝ<br/>ΓΙΑ ΔΙΑΤΑΡΑΞΗ</th>
                      <th rowSpan={2} className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΠΑΡΑΒΑΣΕΙΣ<br/>Κ.Ο.Κ.<br/><u>(ΡΑΜΠΕΣ<br/>Α.Μ.Ε.Α.)</u></th>
                      <th colSpan={3} className="master-pdf-supp-th-group">ΚΑΤΑΣΤΗΜΑΤΑ</th>
                      <th colSpan={2} className="master-pdf-supp-th-group">Μ.Μ.Μ.</th>
                      <th colSpan={2} className="master-pdf-supp-th-group">ΛΟΙΠΑ ΣΗΜΕΙΑ</th>
                    </tr>
                    <tr>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΗΜΕΔΑΠΟΙ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΑΛΛΟΔΑΠΟΙ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΜΗΝΥΣΕΙΣ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΑΥΤΟΦΩΡΑ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΕΛΕΓΧΟΙ<br/>ΚΑΤΑΣΤΗΜΑΤΩΝ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΠΑΡΑΒΑΣΕΙΣ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΠΑΡΑΒΑΣΕΙΣ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΕΛΕΓΧΟΙ<br/>ΑΤΟΜΩΝ</th>
                      <th className="master-pdf-supp-th-col" style={{ width: '5.55%' }}>ΠΑΡΑΒΑΣΕΙΣ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="master-pdf-supp-val"></td>
                      <td className="master-pdf-supp-val">{diatithemenoiAstynomikoiCount}</td>
                      <td className="master-pdf-supp-val">{diatithemenaMesaCount}</td>
                      <td className="master-pdf-supp-val">{covidData.portofoladesImedapoi || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.portofoladesAllodapoi || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.elegxoiKatastimatonGenika || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.elegxoiGiaDiataraxi || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.minyseisDiataraxi || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.autoforaDiataraxi || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.sfragiseisKatastimaton || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.paravaseisKokRampesAMEA || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.elegxoiKatastimataMyna || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.elegxoiAtomonKatastimata || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.paravaseisKatastimata || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.elegxoiAtomonMMM || 0}</td>
                      <td className="master-pdf-supp-val">{covidData.paravaseisMMM || 0}</td>
                      <td className="master-pdf-supp-val">{grandTotals.elegxoiAtomonImedapoi + grandTotals.elegxoiAtomonAllodapoi}</td>
                      <td className="master-pdf-supp-val">{covidData.paravaseisLoipa || 0}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* 4ο ΦΥΛΛΟ - ΕΜΠΡΟΣ (ΣΕΛΙΔΑ 5): ΣΥΛΛΗΨΕΙΣ - ΑΝΕΥΡΕΣΕΙΣ (ΔΥΝΑΜΗ)             */}
            {/* ========================================================================= */}
            <div className={`master-sheet master-sheet-4-front bg-white text-black p-5 sm:p-7 rounded-xl shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 print:m-0 ${
              activePreviewTab === 'ALL' || activePreviewTab === 'SHEET_4' ? 'block' : 'hidden print:block'
            }`}>
              <div className="text-center pb-2 mb-3 border-b-2 border-black">
                <div className="text-[11px] font-bold tracking-wider">
                  ΕΛΛΗΝΙΚΗ ΑΣΤΥΝΟΜΙΑ • ΔΙΕΥΘΥΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ
                </div>
                <div className="text-[13px] font-black uppercase tracking-wide mt-0.5">
                  Α' ΥΠΟΔΙΕΥΘΥΝΣΗ ΠΕΡΙΠΟΛΙΚΩΝ • Α' ΑΛΛΑΓΗ
                </div>
                <div className="text-[15px] font-black underline mt-1">
                  ΔΥΝΑΜΗ &amp; ΑΠΟΔΟΣΗ ΣΥΛΛΗΨΕΩΝ - ΑΝΕΥΡΕΣΕΩΝ
                </div>
                <div className="flex justify-between items-center text-[11px] font-bold mt-2 px-1">
                  <span>ΗΜΕΡΟΜΗΝΙΑ: <strong className="font-mono">{shift.date}</strong></span>
                  <span>ΩΡΕΣ: <strong className="font-mono">{shift.timeRange}</strong></span>
                  <span>ΠΑΡΟΥΣΑ ΔΥΝΑΜΗ: <strong className="font-mono">{shift.force.parousa}</strong> (ΥΠΑΡΧΟΥΣΑ: {shift.force.yparxousa})</span>
                </div>
              </div>

              {/* Force Table + Performance Summary */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                {/* Left: Patrol Distribution */}
                <table className="w-full border-collapse border border-black text-[10.5px]">
                  <thead>
                    <tr className="bg-[#f0f0f0] font-bold text-center">
                      <th className="border border-black p-1">ΚΕΝΤΡΟ / ΤΟΜΕΑΣ</th>
                      <th className="border border-black p-1">ΔΙΑΤΕΘΕΝΤΑ ΠΕΡΙΠΟΛΙΚΑ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-black p-1 font-bold">Α' ΚΕΝΤΡΟ</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">{aStations.length}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1 font-bold">Β' ΚΕΝΤΡΟ</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">{bStations.length}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1 font-bold">Ε' ΚΕΝΤΡΟ</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">{eStations.length}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1 font-bold">ΑΚΙΝΗΤΑ</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">{akinhtaStations.length}</td>
                    </tr>
                    <tr className="bg-[#f0f0f0] font-black">
                      <td className="border border-black p-1">ΣΥΝΟΛΟ ΟΧΗΜΑΤΩΝ</td>
                      <td className="border border-black p-1 text-center font-mono font-black">{diatithemenaMesaCount}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Right: Key Stats Summary */}
                <table className="w-full border-collapse border border-black text-[10.5px]">
                  <thead>
                    <tr className="bg-[#f0f0f0] font-bold text-center">
                      <th className="border border-black p-1">ΚΑΤΗΓΟΡΙΑ ΔΡΑΣΤΗΡΙΟΤΗΤΑΣ</th>
                      <th className="border border-black p-1">ΣΥΝΟΛΟ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-black p-1 font-bold">ΕΛΕΓΧΟΙ ΟΧΗΜΑΤΩΝ</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">{grandTotals.elegxoiOximaton}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1 font-bold">ΕΛΕΓΧΟΙ ΑΤΟΜΩΝ (ΗΜΕΔ./ΑΛΛΟΔ.)</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">{grandTotals.elegxoiAtomonImedapoi + grandTotals.elegxoiAtomonAllodapoi}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1 font-bold">ΠΡΟΣΑΓΩΓΕΣ</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">{grandTotals.prosagogesImedapoi + grandTotals.prosagogesAllodapoi}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1 font-bold">ΣΥΛΛΗΨΕΙΣ (ΑΥΤΟΦΩΡΑ)</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">
                        {grandTotals.syllipseisListia + grandTotals.syllipseisArpagiTsantas + grandTotals.syllipseisOpla + grandTotals.syllipseisNarkotika + grandTotals.syllipseisKlopesDiarrixeis + grandTotals.syllipseisLoipaAdikimata}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1 font-bold">ΑΝΕΥΡΕΣΕΙΣ ΟΧΗΜΑΤΩΝ</td>
                      <td className="border border-black p-1 text-center font-mono font-bold">{grandTotals.anevreseisAftokinita + grandTotals.anevreseisDikyKla}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Grand Totals Table for Arrests & Recoveries Breakdown */}
              <div className="mb-2">
                <table className="w-full border-collapse border border-black text-[11px] font-sans">
                  <thead>
                    <tr className="bg-[#f0f0f0] font-black text-center">
                      <th className="border border-black p-1.5" colSpan={6}>ΑΝΑΛΥΤΙΚΑ ΣΥΝΟΛΑ ΣΥΛΛΗΨΕΩΝ &amp; ΑΝΕΥΡΕΣΕΩΝ</th>
                    </tr>
                    <tr className="bg-white font-bold text-center text-[10px]">
                      <th className="border border-black p-1">ΛΗΣΤΕΙΕΣ</th>
                      <th className="border border-black p-1">ΑΡΠΑΓΕΣ ΤΣΑΝΤΑΣ</th>
                      <th className="border border-black p-1">ΟΠΛΑ</th>
                      <th className="border border-black p-1">ΝΑΡΚΩΤΙΚΑ</th>
                      <th className="border border-black p-1">ΚΛΟΠΕΣ-ΔΙΑΡΡΗΞΕΙΣ</th>
                      <th className="border border-black p-1">ΛΟΙΠΑ ΑΥΤΟΦΩΡΑ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="text-center font-mono font-bold text-sm">
                      <td className="border border-black p-1.5">{grandTotals.syllipseisListia}</td>
                      <td className="border border-black p-1.5">{grandTotals.syllipseisArpagiTsantas}</td>
                      <td className="border border-black p-1.5">{grandTotals.syllipseisOpla}</td>
                      <td className="border border-black p-1.5">{grandTotals.syllipseisNarkotika}</td>
                      <td className="border border-black p-1.5">{grandTotals.syllipseisKlopesDiarrixeis}</td>
                      <td className="border border-black p-1.5">{grandTotals.syllipseisLoipaAdikimata}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* 4ο ΦΥΛΛΟ - ΠΙΣΩ (ΣΕΛΙΔΑ 6): ΑΝΑΛΥΣΗ ΑΥΤΟΦΩΡΩΝ & ΑΝΕΥΡΕΘΕΝΤΩΝ             */}
            {/* ========================================================================= */}
            <div className={`master-sheet master-sheet-4-back bg-white text-black p-5 sm:p-7 rounded-xl shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 print:m-0 ${
              activePreviewTab === 'ALL' || activePreviewTab === 'SHEET_4' ? 'block' : 'hidden print:block'
            }`}>
              {/* Table 1: Ανάλυση Αυτοφώρων */}
              <div className="mb-5">
                <table className="w-full border-collapse border border-black text-[11px] font-sans">
                  <thead>
                    <tr>
                      <th colSpan={6} className="border border-black bg-[#f0f0f0] font-black text-center py-1.5 text-[13px]">
                        ΑΝΑΛΥΣΗ ΑΥΤΟΦΩΡΩΝ-ΣΥΛΛΗΨΕΩΝ
                      </th>
                    </tr>
                    <tr className="text-center font-bold bg-white text-[11px]">
                      <th className="border border-black p-1 w-[8%]" rowSpan={2}>ΩΡΑ</th>
                      <th className="border border-black p-1 w-[14%]" rowSpan={2}>ΚΩΔΙΚΟΣ<br />ΠΕΡ/ΚΟΥ</th>
                      <th className="border border-black p-1 w-[20%]" rowSpan={2}>Α.Τ. - Τ.Α. - Τ.Τ.</th>
                      <th className="border border-black p-1" colSpan={2}>ΣΥΛΛΗΦΘΕΝΤΕΣ</th>
                      <th className="border border-black p-1 w-[33%]" rowSpan={2}>ΑΙΤΙΑ - ΣΥΛΛΗΨΗΣ ΑΥΤΟΦΩΡΟΥ</th>
                    </tr>
                    <tr className="text-center font-bold bg-white text-[10px]">
                      <th className="border border-black p-1 w-[9%]">ΑΡΙΘΜΟΣ</th>
                      <th className="border border-black p-1 w-[16%]">ΕΘΝΙΚΟΤΗΤΑ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {autoforaDisplayRows.map((row, idx) => {
                      if (!row) {
                        return (
                          <tr key={`auto-empty-${idx}`} className="h-6 text-[11px]">
                            <td className="border border-black px-1 text-center font-mono align-middle">&nbsp;</td>
                            <td className="border border-black px-1 text-center font-bold align-middle">&nbsp;</td>
                            <td className="border border-black px-1 text-center align-middle">&nbsp;</td>
                            <td className="border border-black px-1 text-center font-mono font-bold align-middle">&nbsp;</td>
                            <td className="border border-black px-1 text-center text-[10px] align-middle">&nbsp;</td>
                            <td className="border border-black px-1 text-center text-[10.5px] align-middle">&nbsp;</td>
                          </tr>
                        );
                      }
                      const isPrev = Boolean(row.isPreviousShift);
                      const prevBgStyle: React.CSSProperties | undefined = isPrev
                        ? {
                            backgroundColor: '#cceeff',
                            border: '1px solid #000000',
                            outline: '1px solid #000000',
                            WebkitPrintColorAdjust: 'exact',
                            printColorAdjust: 'exact',
                          }
                        : undefined;

                      return (
                        <tr key={`auto-${row.rowKey || idx}`} style={prevBgStyle} className={`h-6 text-[11px] border border-black ${isPrev ? 'bg-[#cceeff]' : ''}`}>
                          <td
                            style={isPrev ? { backgroundColor: '#bfe6ff', border: '1px solid #000000', outline: '1px solid #000000', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } : undefined}
                            className={`border border-black px-1 text-center font-mono font-bold align-middle ${isPrev ? 'text-sky-950 bg-[#bfe6ff]' : ''}`}
                          >
                            {row.time}
                          </td>
                          <td style={prevBgStyle} className="border border-black px-1 text-center font-bold align-middle">{row.stationCode}</td>
                          <td style={prevBgStyle} className="border border-black px-1 text-center align-middle">{row.competentDepartment}</td>
                          <td style={prevBgStyle} className="border border-black px-1 text-center font-mono font-bold align-middle">{row.arrestCount}</td>
                          <td style={prevBgStyle} className="border border-black px-1 text-center text-[10px] align-middle">{row.nationality}</td>
                          <td style={prevBgStyle} className="border border-black px-1 py-0.5 text-center text-[10px] leading-tight align-middle break-words">{row.offenseTitle}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Table 2: Ανάλυση Ανευρεθέντων Οχημάτων */}
              <div className="mb-6">
                <table className="w-full border-collapse border border-black text-[11px] font-sans">
                  <thead>
                    <tr>
                      <th colSpan={6} className="border border-black bg-[#f0f0f0] font-black text-center py-1.5 text-[13px]">
                        ΑΝΑΛΥΣΗ ΑΝΕΥΡΕΘΕΝΤΩΝ ΚΛΕΜΜΕΝΩΝ ΟΧΗΜΑΤΩΝ
                      </th>
                    </tr>
                    <tr className="text-center font-bold bg-white text-[11px]">
                      <th className="border border-black p-1 w-[8%]">ΩΡΑ / ΗΜΕΡ.</th>
                      <th className="border border-black p-1 w-[12%]">ΚΩΔΙΚΟΣ<br />ΠΕΡ/ΚΟΥ</th>
                      <th className="border border-black p-1 w-[26%]">ΟΔΟΣ - ΑΡΜΟΔΙΟ ΤΜΗΜΑ</th>
                      <th className="border border-black p-1 w-[20%]">ΣΤΟΙΧΕΙΑ ΚΥΚΛΟΦΟΡΙΑΣ</th>
                      <th className="border border-black p-1 w-[17%]">ΤΥΠΟΣ ΟΧΗΜΑΤΟΣ</th>
                      <th className="border border-black p-1 w-[17%]">ΤΡΟΠΟΣ ΑΝΕΥΡΕΣΗΣ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehiclesDisplayRows.map((v, idx) => {
                      if (!v) {
                        return (
                          <tr key={`veh-empty-${idx}`} className="h-8 text-[10.5px]">
                            <td className="border border-black px-1 text-center font-mono align-middle">&nbsp;</td>
                            <td className="border border-black px-1 text-center font-bold align-middle">&nbsp;</td>
                            <td className="border border-black px-1 text-center align-middle">&nbsp;</td>
                            <td className="border border-black px-1 text-center font-mono font-bold text-[10px] align-middle">&nbsp;</td>
                            <td className="border border-black px-1.5 py-0.5 text-center text-[9px] align-middle">
                              <span>ΑΥΤΟΚΙΝΗΤΟ / ΔΙΚΥΚΛΟ</span>
                            </td>
                            <td className="border border-black px-1.5 py-0.5 text-center text-[9px] align-middle">
                              <span>ΠΕΡΙΠΟΛΙΑ / ΣΗΜΑ / ΚΑΤΑΔΙΩΞΗ</span>
                            </td>
                          </tr>
                        );
                      }
                      const isPrev = Boolean(v.isPreviousShift || (v.time && v.time.includes('/')));
                      const prevBgStyle: React.CSSProperties | undefined = isPrev
                        ? {
                            backgroundColor: '#cceeff',
                            border: '1px solid #000000',
                            outline: '1px solid #000000',
                            WebkitPrintColorAdjust: 'exact',
                            printColorAdjust: 'exact',
                          }
                        : undefined;

                      const isCar = v.vehicleType === 'ΑΥΤΟΚΙΝΗΤΟ - Ι.Χ.Φ.' || v.vehicleType === 'ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ., Φ.' || v.vehicleType === 'Ι.Χ.Ε.' || (v.vehicleType || '').includes('ΑΥΤΟΚΙΝΗΤΟ');
                      return (
                        <tr key={`veh-${v.id || idx}`} style={prevBgStyle} className={`h-8 text-[10.5px] border border-black ${isPrev ? 'bg-[#cceeff]' : ''}`}>
                          <td
                            style={isPrev ? { backgroundColor: '#bfe6ff', border: '1px solid #000000', outline: '1px solid #000000', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } : undefined}
                            className={`border border-black px-1 text-center font-mono font-bold align-middle ${isPrev ? 'text-sky-950 bg-[#bfe6ff]' : ''}`}
                          >
                            {v.time}
                          </td>
                          <td style={prevBgStyle} className="border border-black px-1 text-center font-bold align-middle">{v.stationCode}</td>
                          <td style={prevBgStyle} className="border border-black px-1 text-center align-middle">{v.locationAndDept}</td>
                          <td style={prevBgStyle} className="border border-black px-1 text-center font-mono font-bold text-[10px] align-middle">{v.plateAndDetails}</td>
                          <td style={prevBgStyle} className="border border-black px-1.5 py-0.5 text-center text-[9.5px] font-bold align-middle">
                            {isCar ? 'ΑΥΤΟΚΙΝΗΤΟ' : 'ΔΙΚΥΚΛΟ'}
                          </td>
                          <td style={prevBgStyle} className="border border-black px-1.5 py-0.5 text-center text-[9.5px] font-bold align-middle">
                            {v.recoveryMethod || 'ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Signatures */}
              <div className="mt-8 pt-3 flex justify-between items-start text-center font-bold text-xs uppercase">
                <div className="w-5/12 flex flex-col items-center">
                  <span className="text-sm tracking-wider font-extrabold">-Ο-</span>
                  <span className="mt-0.5 tracking-wide font-extrabold">ΓΡΑΜΜΑΤΕΑΣ {getShiftChangeLabel()}</span>
                  <div className="h-14 w-44 flex items-center justify-center my-0.5">
                    <SecretarySignatureSVG className="w-44 h-14" />
                  </div>
                  <span className="font-extrabold text-[12px] text-black">ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ</span>
                  <span className="font-extrabold text-[11px] text-black">ΑΡΧΙΦΥΛΑΚΑΣ</span>
                </div>

                <div className="w-5/12 flex flex-col items-center">
                  <span className="text-sm tracking-wider font-extrabold">-Ο-</span>
                  <span className="mt-0.5 tracking-wide font-extrabold">ΠΡΟΪΣΤΑΜΕΝΟΣ {getShiftChangeLabel()}</span>
                  <div className="h-14 w-44 flex items-center justify-center my-0.5">
                    <SupervisorSignatureSVG className="w-44 h-14" />
                  </div>
                  <span className="font-extrabold text-[12px] text-black">ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ</span>
                  <span className="font-extrabold text-[11px] text-black">Υ/Β</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
