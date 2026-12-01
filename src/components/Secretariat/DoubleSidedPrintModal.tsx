import React, { useRef } from 'react';
import { useShift } from '../../context/ShiftContext';
import { PatrolPerformance } from '../../types';
import { AmeshDrashEmblem } from '../AmeshDrashEmblem';
import { SecretarySignatureSVG } from '../Common/SecretarySignature';
import { SupervisorSignatureSVG } from '../Common/SupervisorSignature';
import { isStationEqual } from '../../utils/textUtils';
import { Printer, X, FileText, CheckCircle2 } from 'lucide-react';

interface DoubleSidedPrintModalProps {
  onClose: () => void;
}

export const DoubleSidedPrintModal: React.FC<DoubleSidedPrintModalProps> = ({ onClose }) => {
  const { shift } = useShift();
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const getStationPerf = (code: string) => {
    if (shift.performances[code]) return shift.performances[code];
    const key = Object.keys(shift.performances || {}).find(k => isStationEqual(k, code));
    return key ? shift.performances[key] : undefined;
  };

  const aStations = shift.stations.aKentros.map(code => getStationPerf(code)).filter(Boolean);
  const bStations = shift.stations.bKentros.map(code => getStationPerf(code)).filter(Boolean);
  const eStations = (shift.stations.eKentros || []).map(code => getStationPerf(code)).filter(Boolean);
  const akinhtaStations = shift.stations.akinhta.map(item => getStationPerf(item.code)).filter(Boolean);

  const allPerformances: PatrolPerformance[] = Object.values(shift.performances);
  const calcTotal = (key: keyof PatrolPerformance): number => {
    return allPerformances.reduce((sum, p) => sum + (Number(p[key]) || 0), 0);
  };

  const totalProsagoges = shift.prosagoges.reduce((sum, p) => sum + p.count, 0);
  const imedapoiCount = shift.prosagoges.filter(p => p.category === 'ΗΜΕΔΑΠΟΣ').reduce((sum, p) => sum + p.count, 0);
  const allodapoiCount = shift.prosagoges.filter(p => p.category === 'ΑΛΛΟΔΑΠΟΣ').reduce((sum, p) => sum + p.count, 0);

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
      {/* Print Styles */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 5mm 6mm;
          }
          html, body {
            background-color: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-page-1 {
            page-break-after: always !important;
            break-after: page !important;
          }
          .print-page-2 {
            page-break-before: always !important;
            break-before: page !important;
          }
        }
      `}</style>
      <div className="bg-slate-900/95 border border-white/20 rounded-3xl max-w-5xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Controls (Non-Printable) */}
        <div className="bg-slate-950 px-6 py-4 border-b border-white/10 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <AmeshDrashEmblem size="sm" />
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                <Printer className="w-4 h-4 text-blue-400" />
                ΕΚΤΥΠΩΣΗ ΔΙΠΛΗΣ ΟΨΗΣ (ΑΠΟΔΟΣΗ & ΠΡΟΣΑΓΩΓΕΣ)
              </h2>
              <p className="text-xs text-slate-400">
                Προεπισκόπηση εγγράφου για εκτύπωση μπρος-πίσω (Recto-Verso) σε φύλλο A4
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-blue-900/50 border border-blue-400/30 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Εκτύπωση (Ctrl + P)
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition font-bold cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Preview Area */}
        <div className="p-6 overflow-y-auto bg-slate-950/50 flex-1 space-y-8 print:p-0 print:space-y-0" ref={printRef}>
          {/* FACE 1: ΠΙΝΑΚΑΣ ΑΠΟΔΟΣΗΣ */}
          <div className="bg-white text-black p-8 rounded-xl shadow-xl max-w-4xl mx-auto print:max-w-none print:shadow-none print:rounded-none print:p-6 print-page-1">
            <div className="border-b-2 border-black pb-3 mb-4 text-center">
              <div className="text-[11px] font-bold tracking-wider">
                ΕΛΛΗΝΙΚΗ ΑΣΤΥΝΟΜΙΑ - ΔΙΕΥΘΥΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ
              </div>
              <div className="text-[13px] font-black uppercase tracking-wide mt-1">
                Α' ΥΠΟΔΙΕΥΘΥΝΣΗ ΠΕΡΙΠΟΛΙΚΩΝ - Α' ΑΛΛΑΓΗ
              </div>
              <div className="text-[14px] font-extrabold underline mt-1">
                ΠΙΝΑΚΑΣ ΑΠΟΔΟΣΗΣ ΒΑΡΔΙΑΣ
              </div>
              <div className="flex justify-between items-center text-[11px] font-bold mt-2 px-2">
                <span>ΗΜΕΡΟΜΗΝΙΑ: {shift.date}</span>
                <span>ΩΡΕΣ: {shift.timeRange}</span>
                <span>ΠΑΡΟΥΣΑ: {shift.force.parousa} (ΥΠΑΡΧΟΥΣΑ: {shift.force.yparxousa})</span>
              </div>
            </div>

            <table className="w-full border-collapse border-2 border-black text-[9px] leading-tight">
              <thead>
                <tr className="bg-gray-200 text-center font-bold">
                  <th className="border border-black p-1 w-12" rowSpan={2}>ΣΤΑΘΜΟΣ</th>
                  <th className="border border-black p-1 w-10" rowSpan={2}>ΣΗΜΑΤΑ</th>
                  <th className="border border-black p-1 w-10" rowSpan={2}>ΕΛΕΓΧ. ΟΧΗΜ.</th>
                  <th className="border border-black p-1" colSpan={2}>ΕΛΕΓΧΟΙ ΑΤΟΜΩΝ</th>
                  <th className="border border-black p-1" colSpan={2}>ΠΡΟΣΑΓΩΓΕΣ</th>
                  <th className="border border-black p-1 w-10" rowSpan={2}>ΜΗΝΥΣ. ΓΕΝ.</th>
                  <th className="border border-black p-1" colSpan={4}>ΤΡΟΧΟΝΟΜΙΚΑ</th>
                  <th className="border border-black p-1" colSpan={6}>ΣΥΛΛΗΨΕΙΣ (ΑΥΤΟΦΩΡΑ)</th>
                  <th className="border border-black p-1" colSpan={2}>ΑΝΕΥΡΕΣΕΙΣ</th>
                </tr>
                <tr className="bg-gray-100 text-center font-bold text-[8px]">
                  <th className="border border-black p-1">ΗΜΕΔ.</th>
                  <th className="border border-black p-1">ΑΛΛΟΔ.</th>
                  <th className="border border-black p-1">ΗΜΕΔ.</th>
                  <th className="border border-black p-1">ΑΛΛΟΔ.</th>
                  <th className="border border-black p-1">P.S.</th>
                  <th className="border border-black p-1">ΛΟΙΠ.</th>
                  <th className="border border-black p-1">ΣΤΑΘΜ.</th>
                  <th className="border border-black p-1">ΚΟΚ</th>
                  <th className="border border-black p-1">ΛΗΣΤ.</th>
                  <th className="border border-black p-1">ΤΣΑΝΤ.</th>
                  <th className="border border-black p-1">ΟΠΛΑ</th>
                  <th className="border border-black p-1">ΝΑΡΚ.</th>
                  <th className="border border-black p-1">ΚΛΟΠ.</th>
                  <th className="border border-black p-1">ΛΟΙΠ.</th>
                  <th className="border border-black p-1">ΑΥΤ/ΤΑ</th>
                  <th className="border border-black p-1">Δ/Κ</th>
                </tr>
              </thead>
              <tbody>
                {/* A' Kentro Section */}
                <tr className="bg-gray-100 font-bold text-[9px]">
                  <td colSpan={20} className="border border-black p-1 pl-2">
                    Α' ΚΕΝΤΡΟ ({aStations.length} ΣΤΑΘΜΟΙ)
                  </td>
                </tr>
                {aStations.map((p, idx) => (
                  <tr key={`A_${p.stationCode}_${idx}`} className="text-center font-mono">
                    <td className="border border-black p-1 font-bold font-sans text-left pl-1">{p.stationCode}</td>
                    <td className="border border-black p-1">{p.smataKentrou || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiOximaton || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiAtomonImedapoi || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiAtomonAllodapoi || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.prosagogesImedapoi || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.prosagogesAllodapoi || '-'}</td>
                    <td className="border border-black p-1">{p.minyseisGenika || '-'}</td>
                    <td className="border border-black p-1">{p.troxPointSystem || '-'}</td>
                    <td className="border border-black p-1">{p.troxLoipesKliseis || '-'}</td>
                    <td className="border border-black p-1">{p.troxStathmefseis || '-'}</td>
                    <td className="border border-black p-1">{p.troxMynyseisKOK || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisListia || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisArpagiTsantas || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisOpla || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisNarkotika || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisKlopesDiarrixeis || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisLoipaAdikimata || '-'}</td>
                    <td className="border border-black p-1">{p.anevreseisAftokinita || '-'}</td>
                    <td className="border border-black p-1">{p.anevreseisDikyKla || '-'}</td>
                  </tr>
                ))}
                {/* B' Kentro Section */}
                <tr className="bg-gray-100 font-bold text-[9px]">
                  <td colSpan={20} className="border border-black p-1 pl-2">
                    Β' ΚΕΝΤΡΟ ({bStations.length} ΣΤΑΘΜΟΙ)
                  </td>
                </tr>
                {bStations.map((p, idx) => (
                  <tr key={`B_${p.stationCode}_${idx}`} className="text-center font-mono">
                    <td className="border border-black p-1 font-bold font-sans text-left pl-1">{p.stationCode}</td>
                    <td className="border border-black p-1">{p.smataKentrou || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiOximaton || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiAtomonImedapoi || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiAtomonAllodapoi || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.prosagogesImedapoi || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.prosagogesAllodapoi || '-'}</td>
                    <td className="border border-black p-1">{p.minyseisGenika || '-'}</td>
                    <td className="border border-black p-1">{p.troxPointSystem || '-'}</td>
                    <td className="border border-black p-1">{p.troxLoipesKliseis || '-'}</td>
                    <td className="border border-black p-1">{p.troxStathmefseis || '-'}</td>
                    <td className="border border-black p-1">{p.troxMynyseisKOK || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisListia || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisArpagiTsantas || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisOpla || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisNarkotika || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisKlopesDiarrixeis || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisLoipaAdikimata || '-'}</td>
                    <td className="border border-black p-1">{p.anevreseisAftokinita || '-'}</td>
                    <td className="border border-black p-1">{p.anevreseisDikyKla || '-'}</td>
                  </tr>
                ))}
                {/* E' Kentro Section if any */}
                {eStations.length > 0 && (
                  <>
                    <tr className="bg-gray-100 font-bold text-[9px]">
                      <td colSpan={20} className="border border-black p-1 pl-2">
                        Ε' ΚΕΝΤΡΟ ({eStations.length} ΣΤΑΘΜΟΙ)
                      </td>
                    </tr>
                    {eStations.map((p, idx) => (
                      <tr key={`E_${p.stationCode}_${idx}`} className="text-center font-mono">
                        <td className="border border-black p-1 font-bold font-sans text-left pl-1">{p.stationCode}</td>
                        <td className="border border-black p-1">{p.smataKentrou || '-'}</td>
                        <td className="border border-black p-1">{p.elegxoiOximaton || '-'}</td>
                        <td className="border border-black p-1">{p.elegxoiAtomonImedapoi || '-'}</td>
                        <td className="border border-black p-1">{p.elegxoiAtomonAllodapoi || '-'}</td>
                        <td className="border border-black p-1 font-bold">{p.prosagogesImedapoi || '-'}</td>
                        <td className="border border-black p-1 font-bold">{p.prosagogesAllodapoi || '-'}</td>
                        <td className="border border-black p-1">{p.minyseisGenika || '-'}</td>
                        <td className="border border-black p-1">{p.troxPointSystem || '-'}</td>
                        <td className="border border-black p-1">{p.troxLoipesKliseis || '-'}</td>
                        <td className="border border-black p-1">{p.troxStathmefseis || '-'}</td>
                        <td className="border border-black p-1">{p.troxMynyseisKOK || '-'}</td>
                        <td className="border border-black p-1 font-bold">{p.syllipseisListia || '-'}</td>
                        <td className="border border-black p-1 font-bold">{p.syllipseisArpagiTsantas || '-'}</td>
                        <td className="border border-black p-1 font-bold">{p.syllipseisOpla || '-'}</td>
                        <td className="border border-black p-1 font-bold">{p.syllipseisNarkotika || '-'}</td>
                        <td className="border border-black p-1 font-bold">{p.syllipseisKlopesDiarrixeis || '-'}</td>
                        <td className="border border-black p-1 font-bold">{p.syllipseisLoipaAdikimata || '-'}</td>
                        <td className="border border-black p-1">{p.anevreseisAftokinita || '-'}</td>
                        <td className="border border-black p-1">{p.anevreseisDikyKla || '-'}</td>
                      </tr>
                    ))}
                  </>
                )}
                {/* Akinhta Section */}
                <tr className="bg-gray-100 font-bold text-[9px]">
                  <td colSpan={20} className="border border-black p-1 pl-2">
                    ΑΚΙΝΗΤΟΙ ΣΤΟΧΟΙ ({akinhtaStations.length} ΣΤΑΘΜΟΙ)
                  </td>
                </tr>
                {akinhtaStations.map((p, idx) => (
                  <tr key={`AK_${p.stationCode}_${idx}`} className="text-center font-mono">
                    <td className="border border-black p-1 font-bold font-sans text-left pl-1">{p.stationCode}</td>
                    <td className="border border-black p-1">{p.smataKentrou || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiOximaton || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiAtomonImedapoi || '-'}</td>
                    <td className="border border-black p-1">{p.elegxoiAtomonAllodapoi || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.prosagogesImedapoi || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.prosagogesAllodapoi || '-'}</td>
                    <td className="border border-black p-1">{p.minyseisGenika || '-'}</td>
                    <td className="border border-black p-1">{p.troxPointSystem || '-'}</td>
                    <td className="border border-black p-1">{p.troxLoipesKliseis || '-'}</td>
                    <td className="border border-black p-1">{p.troxStathmefseis || '-'}</td>
                    <td className="border border-black p-1">{p.troxMynyseisKOK || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisListia || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisArpagiTsantas || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisOpla || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisNarkotika || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisKlopesDiarrixeis || '-'}</td>
                    <td className="border border-black p-1 font-bold">{p.syllipseisLoipaAdikimata || '-'}</td>
                    <td className="border border-black p-1">{p.anevreseisAftokinita || '-'}</td>
                    <td className="border border-black p-1">{p.anevreseisDikyKla || '-'}</td>
                  </tr>
                ))}
                {/* Grand Totals */}
                <tr className="bg-gray-300 font-extrabold text-[10px] text-center border-t-2 border-black">
                  <td className="border border-black p-1.5 text-left pl-2">ΓΕΝΙΚΟ ΣΥΝΟΛΟ</td>
                  <td className="border border-black p-1.5">{calcTotal('smataKentrou')}</td>
                  <td className="border border-black p-1.5">{calcTotal('elegxoiOximaton')}</td>
                  <td className="border border-black p-1.5">{calcTotal('elegxoiAtomonImedapoi')}</td>
                  <td className="border border-black p-1.5">{calcTotal('elegxoiAtomonAllodapoi')}</td>
                  <td className="border border-black p-1.5 font-black">{calcTotal('prosagogesImedapoi')}</td>
                  <td className="border border-black p-1.5 font-black">{calcTotal('prosagogesAllodapoi')}</td>
                  <td className="border border-black p-1.5">{calcTotal('minyseisGenika')}</td>
                  <td className="border border-black p-1.5">{calcTotal('troxPointSystem')}</td>
                  <td className="border border-black p-1.5">{calcTotal('troxLoipesKliseis')}</td>
                  <td className="border border-black p-1.5">{calcTotal('troxStathmefseis')}</td>
                  <td className="border border-black p-1.5">{calcTotal('troxMynyseisKOK')}</td>
                  <td className="border border-black p-1.5 font-black">{calcTotal('syllipseisListia')}</td>
                  <td className="border border-black p-1.5 font-black">{calcTotal('syllipseisArpagiTsantas')}</td>
                  <td className="border border-black p-1.5 font-black">{calcTotal('syllipseisOpla')}</td>
                  <td className="border border-black p-1.5 font-black">{calcTotal('syllipseisNarkotika')}</td>
                  <td className="border border-black p-1.5 font-black">{calcTotal('syllipseisKlopesDiarrixeis')}</td>
                  <td className="border border-black p-1.5 font-black">{calcTotal('syllipseisLoipaAdikimata')}</td>
                  <td className="border border-black p-1.5">{calcTotal('anevreseisAftokinita')}</td>
                  <td className="border border-black p-1.5">{calcTotal('anevreseisDikyKla')}</td>
                </tr>
              </tbody>
            </table>

            {/* Signatures */}
            <div className="mt-6 pt-3 border-t border-black grid grid-cols-2 text-center text-[10px] font-bold">
              <div className="flex flex-col items-center">
                <span className="text-[11px]">-Ο-</span>
                <span className="font-extrabold uppercase">ΓΡΑΜΜΑΤΕΑΣ Α' ΑΛΛΑΓΗΣ</span>
                <div className="h-12 flex items-center justify-center my-0.5">
                  <SecretarySignatureSVG className="w-32 h-12" />
                </div>
                <div className="font-extrabold text-[11px] uppercase">ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ</div>
                <div className="font-bold text-[10px] uppercase text-gray-800">ΑΡΧΙΦΥΛΑΚΑΣ</div>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[11px]">-Ο-</span>
                <span className="font-extrabold uppercase">ΠΡΟΪΣΤΑΜΕΝΟΣ Α' ΑΛΛΑΓΗΣ</span>
                <div className="h-12 flex items-center justify-center my-0.5">
                  <SupervisorSignatureSVG className="w-32 h-12" />
                </div>
                <div className="font-extrabold text-[11px] uppercase">ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ</div>
                <div className="font-bold text-[10px] uppercase text-gray-800">Υ/Β</div>
              </div>
            </div>
          </div>

          <div className="print-page-break no-print text-center py-2 text-xs font-mono text-slate-500">
            ------------------ ΔΙΑΧΩΡΙΣΤΙΚΟ ΟΨΗΣ 2 ------------------
          </div>

          {/* FACE 2: ΠΙΝΑΚΑΣ ΠΡΟΣΑΓΩΓΩΝ */}
          <div className="bg-white text-black p-8 rounded-xl shadow-xl max-w-4xl mx-auto print:max-w-none print:shadow-none print:rounded-none print:p-6 print-page-2">
            <div className="border-b-2 border-black pb-3 mb-4 text-center">
              <div className="text-[11px] font-bold tracking-wider">
                ΕΛΛΗΝΙΚΗ ΑΣΤΥΝΟΜΙΑ - ΔΙΕΥΘΥΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ
              </div>
              <div className="text-[13px] font-black uppercase tracking-wide mt-1">
                Α' ΥΠΟΔΙΕΥΘΥΝΣΗ ΠΕΡΙΠΟΛΙΚΩΝ - Α' ΑΛΛΑΓΗ
              </div>
              <div className="text-[14px] font-extrabold underline mt-1">
                ΚΑΤΑΣΤΑΣΗ ΠΡΟΣΑΓΩΓΩΝ ΒΑΡΔΙΑΣ
              </div>
              <div className="flex justify-between items-center text-[11px] font-bold mt-2 px-2">
                <span>ΗΜΕΡΟΜΗΝΙΑ: {shift.date}</span>
                <span>ΩΡΕΣ: {shift.timeRange}</span>
                <span>
                  ΣΥΝΟΛΟ ΠΡΟΣΑΓΩΓΩΝ: <strong>{totalProsagoges}</strong> (ΗΜΕΔΑΠΟΙ: {imedapoiCount} | ΑΛΛΟΔΑΠΟΙ: {allodapoiCount})
                </span>
              </div>
            </div>

            <table className="w-full border-collapse border-2 border-black text-[10px] leading-snug">
              <thead>
                <tr className="bg-gray-200 text-center font-bold text-[10px]">
                  <th className="border border-black p-1.5 w-14">ΩΡΑ</th>
                  <th className="border border-black p-1.5 w-20">ΣΤΑΘΜΟΣ</th>
                  <th className="border border-black p-1.5 text-left pl-2">ΤΜΗΜΑ ΠΡΟΣΑΓΩΓΗΣ</th>
                  <th className="border border-black p-1.5 w-16">ΑΤΟΜΑ</th>
                  <th className="border border-black p-1.5 w-32">ΥΠΗΚΟΟΤΗΤΑ</th>
                  <th className="border border-black p-1.5 text-left pl-2">ΠΑΡΑΤΗΡΗΣΕΙΣ / ΑΙΤΙΑ</th>
                </tr>
              </thead>
              <tbody>
                {shift.prosagoges.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="border border-black p-4 text-center italic text-gray-500">
                      Ουδεμία προσαγωγή καταγεγραμμένη
                    </td>
                  </tr>
                ) : (
                  shift.prosagoges.map((item, idx) => (
                    <tr key={item.id || idx} className="text-center font-sans">
                      <td className="border border-black p-1.5 font-mono font-bold">{item.time}</td>
                      <td className="border border-black p-1.5 font-mono font-bold">{item.stationCode}</td>
                      <td className="border border-black p-1.5 text-left pl-2 font-semibold">{item.department}</td>
                      <td className="border border-black p-1.5 font-bold font-mono text-center">{item.count}</td>
                      <td className="border border-black p-1.5 text-left pl-2">
                        {item.nationality || item.category}
                      </td>
                      <td className="border border-black p-1.5 text-left pl-2">
                        {item.remarks || '-'}
                        {item.isAutoforo && ' [ΑΥΤΟΦΩΡΟ]'}
                      </td>
                    </tr>
                  ))
                )}
                <tr className="bg-gray-200 font-extrabold text-[11px] border-t-2 border-black">
                  <td colSpan={3} className="border border-black p-2 text-right pr-3">
                    ΓΕΝΙΚΟ ΣΥΝΟΛΟ ΠΡΟΣΑΓΩΓΩΝ:
                  </td>
                  <td className="border border-black p-2 text-center font-mono">
                    {totalProsagoges}
                  </td>
                  <td colSpan={2} className="border border-black p-2 text-left pl-3 text-[10px]">
                    (Ημεδαποί: {imedapoiCount} • Αλλοδαποί: {allodapoiCount})
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-8 pt-4 border-t border-black grid grid-cols-2 text-center text-[10px] font-bold">
              <div className="flex flex-col items-center">
                <span className="text-[11px]">-Ο-</span>
                <span className="font-extrabold uppercase">ΓΡΑΜΜΑΤΕΑΣ Α' ΑΛΛΑΓΗΣ</span>
                <div className="h-12 flex items-center justify-center my-0.5">
                  <SecretarySignatureSVG className="w-32 h-12" />
                </div>
                <div className="font-extrabold text-[11px] uppercase">ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ</div>
                <div className="font-bold text-[10px] uppercase text-gray-800">ΑΡΧΙΦΥΛΑΚΑΣ</div>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[11px]">-Ο-</span>
                <span className="font-extrabold uppercase">ΠΡΟΪΣΤΑΜΕΝΟΣ Α' ΑΛΛΑΓΗΣ</span>
                <div className="h-12 flex items-center justify-center my-0.5">
                  <SupervisorSignatureSVG className="w-32 h-12" />
                </div>
                <div className="font-extrabold text-[11px] uppercase">ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ</div>
                <div className="font-bold text-[10px] uppercase text-gray-800">Υ/Β</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
