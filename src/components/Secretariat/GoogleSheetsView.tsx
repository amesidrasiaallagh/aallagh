import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import {
  FileSpreadsheet,
  Download,
  Copy,
  Check,
  Printer,
  Calendar,
  Layers,
  ArrowUpDown,
} from 'lucide-react';

export const GoogleSheetsView: React.FC = () => {
  const { shift } = useShift();
  const [copied, setCopied] = useState(false);

  // Group all stations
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

  const handleCopyTsv = () => {
    const headers = [
      'ΣΤΑΘΜΟΣ',
      'ΚΕΝΤΡΟ',
      'ΣΗΜΑΤΑ',
      'ΕΛΕΓΧΟΙ ΟΧΗΜΑΤΩΝ',
      'ΕΛΕΓΧΟΙ ΗΜΕΔΑΠΩΝ',
      'ΕΛΕΓΧΟΙ ΑΛΛΟΔΑΠΩΝ',
      'ΠΡΟΣΑΓΩΓΕΣ ΗΜΕΔΑΠΩΝ',
      'ΠΡΟΣΑΓΩΓΕΣ ΑΛΛΟΔΑΠΩΝ',
      'ΜΗΝΥΣΕΙΣ ΓΕΝΙΚΑ',
      'POINT SYSTEM',
      'ΛΟΙΠΕΣ ΚΛΗΣΕΙΣ',
      'ΣΤΑΘΜΕΥΣΕΙΣ',
      'ΜΗΝΥΣΕΙΣ ΚΟΚ',
      'ΑΝΕΥΡΕΣΕΙΣ ΑΥΤΟΚΙΝΗΤΑ',
      'ΑΝΕΥΡΕΣΕΙΣ ΔΙΚΥΚΛΑ',
    ];

    const rows = allStations.map(({ code, center }) => {
      const p = shift.performances[code] || {};
      return [
        code,
        center,
        p.smataKentrou || 0,
        p.elegxoiOximaton || 0,
        p.elegxoiAtomonImedapoi || 0,
        p.elegxoiAtomonAllodapoi || 0,
        p.prosagogesImedapoi || 0,
        p.prosagogesAllodapoi || 0,
        p.minyseisGenika || 0,
        p.troxPointSystem || 0,
        p.troxLoipesKliseis || 0,
        p.troxStathmefseis || 0,
        p.troxMynyseisKOK || 0,
        p.anevreseisAftokinita || 0,
        p.anevreseisDikyKla || 0,
      ].join('\t');
    });

    const tsvContent = [headers.join('\t'), ...rows].join('\n');
    navigator.clipboard.writeText(tsvContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Σταθμός',
      'Κέντρο',
      'Σήματα',
      'Έλεγχοι Οχημάτων',
      'Έλεγχοι Ημεδαπών',
      'Έλεγχοι Αλλοδαπών',
      'Προσαγωγές Ημεδαπών',
      'Προσαγωγές Αλλοδαπών',
      'Μηνύσεις',
      'Point System',
      'Λοιπές Κλήσεις',
      'Σταθμεύσεις',
      'Μηνύσεις ΚΟΚ',
      'Ανευρέσεις Αυτοκίνητα',
      'Ανευρέσεις Δίκυκλα',
    ];

    const rows = allStations.map(({ code, center }) => {
      const p = shift.performances[code] || {};
      return [
        `"${code}"`,
        `"${center}"`,
        p.smataKentrou || 0,
        p.elegxoiOximaton || 0,
        p.elegxoiAtomonImedapoi || 0,
        p.elegxoiAtomonAllodapoi || 0,
        p.prosagogesImedapoi || 0,
        p.prosagogesAllodapoi || 0,
        p.minyseisGenika || 0,
        p.troxPointSystem || 0,
        p.troxLoipesKliseis || 0,
        p.troxStathmefseis || 0,
        p.troxMynyseisKOK || 0,
        p.anevreseisAftokinita || 0,
        p.anevreseisDikyKla || 0,
      ].join(';');
    });

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `AmeshDrash_${shift.date.replace(/[\/-]/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Top action bar */}
      <div className="bg-slate-900/90 p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider">
              GOOGLE SHEETS & EXCEL LIVE EXPORT
            </h3>
            <p className="text-xs text-slate-400">
              Προβολή και άμεση εξαγωγή δεδομένων βάρδιας ({shift.date})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyTsv}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold border border-white/10 transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-blue-400" />}
            <span>{copied ? 'Αντιγράφηκε!' : 'Αντιγραφή για Sheets'}</span>
          </button>

          <button
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-950/50 border border-emerald-400/40 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Λήψη CSV</span>
          </button>
        </div>
      </div>

      {/* Sheets-like Preview Table */}
      <div className="bg-slate-950 rounded-2xl border border-white/10 overflow-x-auto shadow-2xl">
        <table className="w-full text-xs text-left font-mono border-collapse">
          <thead>
            <tr className="bg-emerald-950/40 text-emerald-300 border-b border-white/10 uppercase tracking-wider text-[11px]">
              <th className="p-3 border-r border-white/5">#</th>
              <th className="p-3 border-r border-white/5">Σταθμός</th>
              <th className="p-3 border-r border-white/5 text-center">Κέντρο</th>
              <th className="p-3 border-r border-white/5 text-center">Σήματα</th>
              <th className="p-3 border-r border-white/5 text-center">Ελ. Οχημάτων</th>
              <th className="p-3 border-r border-white/5 text-center">Ελ. Ημεδαπών</th>
              <th className="p-3 border-r border-white/5 text-center">Ελ. Αλλοδαπών</th>
              <th className="p-3 border-r border-white/5 text-center">Προσ. Ημεδαπών</th>
              <th className="p-3 border-r border-white/5 text-center">Προσ. Αλλοδαπών</th>
              <th className="p-3 border-r border-white/5 text-center">Μηνύσεις</th>
              <th className="p-3 border-r border-white/5 text-center">Point System</th>
              <th className="p-3 border-r border-white/5 text-center">Λοιπές</th>
              <th className="p-3 border-r border-white/5 text-center">Σταθμεύσεις</th>
              <th className="p-3 border-r border-white/5 text-center">Μην. ΚΟΚ</th>
              <th className="p-3 border-r border-white/5 text-center">Αυτοκίνητα</th>
              <th className="p-3 text-center">Δίκυκλα</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-300">
            {allStations.map(({ code, center }, idx) => {
              const p = shift.performances[code] || {};
              return (
                <tr key={code} className="hover:bg-white/5 transition">
                  <td className="p-2.5 text-slate-500 border-r border-white/5 text-center">{idx + 1}</td>
                  <td className="p-2.5 font-bold text-white border-r border-white/5">{code}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{center}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.smataKentrou || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.elegxoiOximaton || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.elegxoiAtomonImedapoi || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.elegxoiAtomonAllodapoi || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5 text-amber-300 font-bold">{p.prosagogesImedapoi || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5 text-amber-300 font-bold">{p.prosagogesAllodapoi || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.minyseisGenika || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.troxPointSystem || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.troxLoipesKliseis || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.troxStathmefseis || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5">{p.troxMynyseisKOK || 0}</td>
                  <td className="p-2.5 text-center border-r border-white/5 text-emerald-300 font-bold">{p.anevreseisAftokinita || 0}</td>
                  <td className="p-2.5 text-center text-emerald-300 font-bold">{p.anevreseisDikyKla || 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
