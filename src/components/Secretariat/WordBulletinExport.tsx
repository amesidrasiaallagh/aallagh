import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { FileText, Download, Copy, Check, Printer, Shield } from 'lucide-react';

export const WordBulletinExport: React.FC = () => {
  const { shift } = useShift();
  const [copied, setCopied] = useState(false);

  // Calculate stats for the summary box at the end of the bulletin
  const arrestsDioktika = shift.autofora
    .filter(a => a.offenseCategory === 'ΚΑΤΑΔΙΩΚΤΙΚΑ')
    .reduce((sum, a) => sum + a.arrestCount, 0);
  const arrestsDocs = shift.autofora
    .filter(a => a.offenseCategory === 'ΠΛΑΣΤΟΓΡΑΦΙΑ' || a.offenseCategory === 'ΑΛΛΟΔΑΠΟΙ')
    .reduce((sum, a) => sum + a.arrestCount, 0);
  const totalArrests = shift.autofora.reduce((sum, a) => sum + a.arrestCount, 0);
  const loipesArrests = Math.max(0, totalArrests - arrestsDioktika - arrestsDocs);
  const totalProsagoges = shift.prosagoges.reduce((sum, p) => sum + p.count, 0);

  const stolenCars = shift.recoveredVehicles.filter(v => v.vehicleType === 'Ι.Χ.Ε.').length;
  const stolenBikes = shift.recoveredVehicles.filter(v => v.vehicleType === 'Δ/Κ').length;
  const stolenTrucks = shift.recoveredVehicles.filter(v => v.vehicleType === 'Φ/Γ').length;

  const handleCopyFormattedText = () => {
    const el = document.getElementById('bulletin-printable-content');
    if (el) {
      const range = document.createRange();
      range.selectNode(el);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      document.execCommand('copy');
      window.getSelection()?.removeAllRanges();
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadWordDoc = () => {
    const content = document.getElementById('bulletin-printable-content')?.innerHTML;
    if (!content) return;
    const htmlDocument = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Ενημερωτικό Δελτίο</title>
        <style>
          body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; color: #000; line-height: 1.3; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          th, td { border: 1px solid #000; padding: 6px 8px; vertical-align: top; font-size: 10.5pt; }
          .header-box { text-align: center; font-weight: bold; background-color: #5dade2; color: #000; padding: 10px; margin: 15px 0; font-size: 13pt; border-radius: 20px; }
          .summary-table { width: 75%; margin: 20px auto; border-collapse: collapse; }
          .summary-table td { border: 1px solid #000; padding: 5px 10px; font-weight: bold; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .bold { font-weight: bold; }
        </style>
      </head>
      <body>
        ${content}
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff', htmlDocument], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Enimerotiko_Deltio_Syllipseon_${shift.date.replace(/\//g, '-')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 backdrop-blur-xl p-4 sm:p-5 rounded-2xl border border-white/10 shadow-2xl">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-400" />
            </div>
            <h2 className="text-sm font-bold text-white tracking-wide">
              ΕΝΗΜΕΡΩΤΙΚΟ ΔΕΛΤΙΟ ΣΥΛΛΗΨΕΩΝ (ΠΡΟΤΥΠΟ WORD)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Έτοιμο δελτίο προς αποστολή στην Υποδιεύθυνση Περιπολικών
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleCopyFormattedText}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition border border-white/10 shadow-sm backdrop-blur-md cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-300" />}
            {copied ? 'Αντιγράφηκε για Word!' : 'Αντιγραφή για Word'}
          </button>
          <button
            onClick={handleDownloadWordDoc}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600/80 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-blue-900/40 border border-blue-400/30 backdrop-blur-md cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Λήψη Word (.doc)
          </button>
        </div>
      </div>

      {/* Official Formatted Bulletin View */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-8 sm:p-12 max-w-4xl mx-auto text-slate-900 font-serif">
        <div id="bulletin-printable-content" className="space-y-6">
          {/* Police Header */}
          <div className="flex items-start gap-4 border-b border-slate-300 pb-4">
            <div className="w-16 h-16 rounded-full bg-blue-900 border-2 border-slate-400 flex items-center justify-center text-white shrink-0">
              <Shield className="w-10 h-10 text-blue-200" />
            </div>
            <div className="text-xs font-bold tracking-tight uppercase leading-tight space-y-0.5">
              <div>ΕΛΛΗΝΙΚΗ ΑΣΤΥΝΟΜΙΑ</div>
              <div>ΓΕΝΙΚΗ ΑΣΤΥΝΟΜΙΚΗ ΔΙΕΥΘΥΝΣΗ ΑΤΤΙΚΗΣ</div>
              <div>ΔΙΕΥΘΥΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ</div>
              <div>Α' ΥΠΟΔΙΕΥΘΥΝΣΗ ΠΕΡΙΠΟΛΙΚΩΝ</div>
            </div>
          </div>

          {/* Cyan Title Banner */}
          <div className="bg-sky-400 text-black text-center font-bold py-3.5 px-4 rounded-3xl shadow-sm space-y-1">
            <div className="text-sm sm:text-base uppercase tracking-wide">
              ΕΝΗΜΕΡΩΤΙΚΟ ΔΕΛΤΙΟ ΣΥΛΛΗΨΕΩΝ
            </div>
            <div className="text-xs sm:text-sm font-semibold uppercase">
              Α' ΑΛΛΑΓΗΣ ΠΕΡΙΠΟΛΙΚΩΝ
            </div>
            <div className="text-xs font-bold">
              ΑΠΟ ΩΡΑ {shift.timeRange.split('-')[0]} ΤΗΣ {shift.date} ΕΩΣ ΩΡΑ {shift.timeRange.split('-')[1]}
            </div>
          </div>

          {/* Table of Arrests */}
          <div className="border border-black overflow-hidden">
            <div className="bg-slate-100 border-b border-black py-2 text-center font-bold text-xs uppercase tracking-wider">
              ΠΙΝΑΚΑΣ ΣΥΛΛΗΦΘΕΝΤΩΝ ΑΤΟΜΩΝ
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <tbody className="divide-y divide-black">
                {shift.autofora.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-500 italic">
                      Ουδέν συμβάν καταγεγραμμένο
                    </td>
                  </tr>
                ) : (
                  shift.autofora.map((item, idx) => (
                    <tr key={item.id} className="border-b border-black">
                      {/* Number Column */}
                      <td className="w-10 py-3 px-2 text-center font-bold border-r border-black align-top font-mono">
                        {idx + 1}.
                      </td>
                      {/* Time, Count, Place, Dept, Offense Column */}
                      <td className="w-48 py-3 px-3 border-r border-black align-top space-y-1">
                        <div className="font-mono font-bold">{item.time}</div>
                        <div className="font-bold text-slate-950 uppercase">
                          {item.arrestCount} {item.arrestCount === 1 ? 'ΑΤΟΜΟ' : 'ΑΤΟΜΑ'}
                        </div>
                        <div className="font-semibold uppercase text-slate-800 text-[11px]">
                          {item.location}
                        </div>
                        <div className="font-semibold uppercase text-blue-950 text-[11px]">
                          {item.competentDepartment}
                        </div>
                        <div className="font-bold uppercase text-red-900 text-[11px] pt-1">
                          {item.offenseTitle || item.offenseCategory}
                        </div>
                      </td>
                      {/* Dispatch Narrative Description Column */}
                      <td className="py-3 px-4 align-top leading-relaxed text-xs whitespace-pre-wrap">
                        {item.dispatchText}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Statistical Breakdown Box */}
          <div className="pt-4 space-y-4">
            <table className="w-full sm:w-3/4 mx-auto border border-black text-xs font-bold">
              <tbody>
                <tr className="border-b border-black">
                  <td className="py-1.5 px-3 border-r border-black">ΚΑΤΑΔΙΩΚΤΙΚΑ ΕΓΓΡΑΦΑ:</td>
                  <td className="py-1.5 px-3 text-right font-mono w-20">
                    {String(arrestsDioktika).padStart(2, '0')}
                  </td>
                </tr>
                <tr className="border-b border-black">
                  <td className="py-1.5 px-3 border-r border-black">ΠΛΑΣΤΑ ΕΓΓΡΑΦΑ / ΑΛΛΟΔΑΠΟΙ:</td>
                  <td className="py-1.5 px-3 text-right font-mono w-20">
                    {String(arrestsDocs).padStart(2, '0')}
                  </td>
                </tr>
                <tr className="border-b border-black">
                  <td className="py-1.5 px-3 border-r border-black">ΛΟΙΠΕΣ ΣΥΛΛΗΨΕΙΣ (ΑΥΤΟΦΩΡΑ):</td>
                  <td className="py-1.5 px-3 text-right font-mono w-20">
                    {String(loipesArrests).padStart(2, '0')}
                  </td>
                </tr>
                <tr className="border-b border-black bg-slate-100">
                  <td className="py-1.5 px-3 border-r border-black">ΣΥΝΟΛΟ ΣΥΛΛΗΨΕΩΝ:</td>
                  <td className="py-1.5 px-3 text-right font-mono w-20">
                    {String(totalArrests).padStart(2, '0')}
                  </td>
                </tr>
                <tr className="bg-slate-100">
                  <td className="py-1.5 px-3 border-r border-black">ΣΥΝΟΛΟ ΠΡΟΣΑΓΩΓΩΝ:</td>
                  <td className="py-1.5 px-3 text-right font-mono w-20">
                    {String(totalProsagoges).padStart(2, '0')}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Recovered Vehicles Summary Box */}
            <div className="pt-2">
              <div className="text-center font-bold text-xs underline mb-2 uppercase">
                ΑΝΕΥΡΕΘΕΝΤΑ ΚΛΑΠΕΝΤΑ ΟΧΗΜΑΤΑ
              </div>
              <table className="w-full sm:w-1/2 mx-auto border border-black text-xs font-bold">
                <tbody>
                  <tr className="border-b border-black">
                    <td className="py-1.5 px-3 border-r border-black">ΑΥΤΟΚΙΝΗΤΑ (Ι.Χ.Ε.):</td>
                    <td className="py-1.5 px-3 text-right font-mono w-20">
                      {stolenCars > 0 ? String(stolenCars).padStart(2, '0') : '-'}
                    </td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="py-1.5 px-3 border-r border-black">ΔΙΚΥΚΛΑ (Δ/Κ):</td>
                    <td className="py-1.5 px-3 text-right font-mono w-20">
                      {stolenBikes > 0 ? String(stolenBikes).padStart(2, '0') : '-'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 border-r border-black">ΦΟΡΤΗΓΑ (Φ/Γ):</td>
                    <td className="py-1.5 px-3 text-right font-mono w-20">
                      {stolenTrucks > 0 ? String(stolenTrucks).padStart(2, '0') : '-'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
