import React, { useState, useRef } from 'react';
import { useShift } from '../../context/ShiftContext';
import { ProsagogiEntry } from '../../types';
import { normalizeStationCode, getCurrentTime24, formatTo24Hour } from '../../utils/textUtils';
import { TimeInput24 } from '../Common/TimeInput24';
import { DepartmentSelector } from '../Common/DepartmentSelector';
import { SecretarySignatureSVG } from '../Common/SecretarySignature';
import { SupervisorSignatureSVG } from '../Common/SupervisorSignature';
import {
  Printer,
  Plus,
  Trash2,
  Edit2,
  X,
  ClipboardList,
  Lock,
} from 'lucide-react';

const MIN_SHEET_ROWS = 15;

const COMMON_NATIONALITIES = [
  'ΕΛΛΗΝΙΚΗ',
  'ΑΛΒΑΝΙΚΗ',
  'ΠΑΚΙΣΤΑΝΙΚΗ',
  'ΑΛΓΕΡΙΝΗ',
  'ΣΥΡΙΑΚΗ',
  'ΑΦΓΑΝΙΚΗ',
  'ΓΕΩΡΓΙΑΝΗ',
  'ΡΟΥΜΑΝΙΚΗ',
  'ΒΟΥΛΓΑΡΙΚΗ',
  'ΜΑΡΟΚΙΝΗ',
];

export const ProsagogesList: React.FC = () => {
  const { shift, addOrUpdateProsagogi, addMultipleProsagoges, deleteProsagogi } = useShift();
  const printRef = useRef<HTMLDivElement>(null);

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ProsagogiEntry | null>(null);

  const aStations = (shift.stations?.aKentros || []).map(normalizeStationCode);
  const bStations = (shift.stations?.bKentros || []).map(normalizeStationCode);
  const eStations = (shift.stations?.eKentros || []).map(normalizeStationCode);
  const akinhtaStations = (shift.stations?.akinhta || []).map(a => normalizeStationCode(a.code));

  const workingStations = Array.from(
    new Set([
      ...aStations,
      ...bStations,
      ...eStations,
      ...akinhtaStations,
    ])
  ).filter(Boolean);

  const fallbackStations = ['Α 1-1', 'Α 1-2', 'Α 2-1', 'Α 3-1', 'Α 4-1', 'Β 1-1', 'Ε 1-1'];
  const stationOptions = workingStations.length > 0 ? workingStations : fallbackStations;

  // Form State for Adding / Editing Prosagogi
  const [formData, setFormData] = useState<Partial<ProsagogiEntry> & { persons?: { nationality: string; category: 'ΗΜΕΔΑΠΟΣ' | 'ΑΛΛΟΔΑΠΟΣ'; remarks?: string }[] }>({
    time: getCurrentTime24(),
    stationCode: stationOptions[0] || 'Α 1-1',
    center: 'A',
    department: '',
    count: 1,
    persons: [{ nationality: 'ΕΛΛΗΝΙΚΗ', category: 'ΗΜΕΔΑΠΟΣ', remarks: '' }],
    category: 'ΗΜΕΔΑΠΟΣ',
    nationality: 'ΕΛΛΗΝΙΚΗ',
    remarks: '',
    isAutoforo: false,
  });

  const getShiftChangeLabel = (_shiftType?: string, _shiftName?: string): string => {
    return "Α' ΑΛΛΑΓΗΣ";
  };

  const shiftChangeLabel = getShiftChangeLabel(shift.shiftType, shift.shiftName);

  const openCreateModal = () => {
    if (shift.isLocked) return;
    setEditingItem(null);
    const defaultStation = stationOptions[0] || 'Α 1-1';
    setFormData({
      id: `p-${Date.now()}`,
      time: getCurrentTime24(),
      stationCode: defaultStation,
      center: 'A',
      department: '',
      count: 1,
      persons: [{ nationality: '', category: 'ΗΜΕΔΑΠΟΣ', remarks: '' }],
      category: 'ΗΜΕΔΑΠΟΣ',
      nationality: '',
      remarks: '',
      isAutoforo: false,
      createdAt: new Date().toISOString(),
    });
    setShowAddModal(true);
  };

  const openEditModal = (item: ProsagogiEntry) => {
    if (shift.isLocked) return;
    setEditingItem(item);
    const nat = item.nationality || (item.category === 'ΗΜΕΔΑΠΟΣ' ? 'ΕΛΛΗΝΙΚΗ' : '');
    setFormData({
      ...item,
      time: formatTo24Hour(item.time),
      persons: [{ nationality: nat, category: item.category, remarks: item.remarks || '' }],
    });
    setShowAddModal(true);
  };

  const handleCountChange = (newCount: number) => {
    const validCount = Math.max(1, Math.min(10, newCount || 1));
    const currentPersons = [...(formData.persons || [])];
    while (currentPersons.length < validCount) {
      currentPersons.push({
        nationality: '',
        category: 'ΗΜΕΔΑΠΟΣ',
        remarks: '',
      });
    }
    if (currentPersons.length > validCount) {
      currentPersons.splice(validCount);
    }
    setFormData(prev => ({
      ...prev,
      count: validCount,
      persons: currentPersons,
      nationality: currentPersons[0]?.nationality || prev.nationality || '',
    }));
  };

  const isTimeValid = Boolean(formData.time && formData.time.trim().length > 0);
  const isDeptValid = Boolean(formData.department && formData.department.trim().length > 0);
  const isCountValid = Boolean(formData.count && Number(formData.count) >= 1);
  const isNationalityValid =
    formData.count === 1
      ? Boolean(formData.persons?.[0]?.nationality?.trim() || formData.nationality?.trim())
      : Boolean(
          formData.persons &&
          formData.persons.length === formData.count &&
          formData.persons.every(p => p.nationality && p.nationality.trim().length > 0)
        );
  const isFormValid = isTimeValid && isDeptValid && isCountValid && isNationalityValid;

  const handleSubmitProsagogi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      return;
    }

    const timeVal = (formData.time || '').trim();
    const deptVal = (formData.department || '').trim();
    const normStation = normalizeStationCode(formData.stationCode || 'Α 1-1');
    let center = 'A';
    if (shift.stations.bKentros.some(c => c === normStation)) center = 'B';
    else if (shift.stations.eKentros.some(c => c === normStation)) center = 'E';
    else if (shift.stations.akinhta.some(a => a.code === normStation)) center = 'AKINHTA';

    const isAllodNat = (nat: string) => nat && !nat.includes('ΕΛΛ') && nat !== 'ΗΜΕΔΑΠΟΣ' && nat !== 'ΕΛΛΗΝΑΣ' && nat !== 'ΕΛΛΗΝΙΔΑ';

    const persons = (formData.persons && formData.persons.length > 0)
      ? formData.persons
      : [{ nationality: formData.nationality || '', category: (formData.category || 'ΗΜΕΔΑΠΟΣ') as any, remarks: formData.remarks || '' }];

    if (persons.length === 1) {
      const p = persons[0];
      const natVal = (p.nationality || formData.nationality || '').trim().toUpperCase() || 'ΕΛΛΗΝΙΚΗ';
      const isAllod = isAllodNat(natVal);
      const finalItem: ProsagogiEntry = {
        id: formData.id || `p-${Date.now()}`,
        time: formatTo24Hour(timeVal),
        stationCode: normStation || 'Α 1-1',
        center,
        department: deptVal,
        count: 1,
        category: isAllod ? 'ΑΛΛΟΔΑΠΟΣ' : 'ΗΜΕΔΑΠΟΣ',
        nationality: natVal,
        remarks: p.remarks || formData.remarks || '',
        isAutoforo: !!formData.isAutoforo,
        createdAt: formData.createdAt || new Date().toISOString(),
      };
      await addOrUpdateProsagogi(finalItem);
    } else {
      // Multiple persons -> Group by nationality maintaining entry order
      const groupedOrder: string[] = [];
      const groupedByNat: { [natKey: string]: { count: number; nationality: string; remarksList: string[] } } = {};

      persons.forEach(p => {
        const nat = (p.nationality || formData.nationality || '').trim().toUpperCase() || 'ΕΛΛΗΝΙΚΗ';
        if (!groupedByNat[nat]) {
          groupedByNat[nat] = { count: 0, nationality: nat, remarksList: [] };
          groupedOrder.push(nat);
        }
        groupedByNat[nat].count += 1;
        if (p.remarks?.trim()) {
          groupedByNat[nat].remarksList.push(p.remarks.trim());
        }
      });

      const entriesToSave: ProsagogiEntry[] = groupedOrder.map((natKey, idx) => {
        const grp = groupedByNat[natKey];
        const pNat = grp.nationality;
        const pAllod = isAllodNat(pNat);
        const combinedRemarks = grp.remarksList.length > 0
          ? Array.from(new Set(grp.remarksList)).join(', ')
          : (formData.remarks || '');

        return {
          id: (idx === 0 && editingItem) ? editingItem.id : `p-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
          time: formatTo24Hour(timeVal),
          stationCode: normStation || 'Α 1-1',
          center,
          department: deptVal,
          count: grp.count,
          category: pAllod ? 'ΑΛΛΟΔΑΠΟΣ' : 'ΗΜΕΔΑΠΟΣ',
          nationality: pNat,
          remarks: combinedRemarks,
          isAutoforo: !!formData.isAutoforo,
          createdAt: formData.createdAt || new Date().toISOString(),
        };
      });
      await addMultipleProsagoges(entriesToSave, editingItem?.id);
    }

    setShowAddModal(false);
  };

  const handlePrint = () => {
    try {
      window.print();
    } catch (e) {
      console.warn('Print triggered:', e);
    }
  };

  const totalCount = shift.prosagoges.reduce((sum, p) => sum + p.count, 0);
  const imedapoiCount = shift.prosagoges.filter(p => p.category === 'ΗΜΕΔΑΠΟΣ').reduce((sum, p) => sum + p.count, 0);
  const allodapoiCount = shift.prosagoges.filter(p => p.category === 'ΑΛΛΟΔΑΠΟΣ').reduce((sum, p) => sum + p.count, 0);

  // Generate padded rows for full A4 sheet view
  const prosagogesList = shift.prosagoges;
  const emptyRowsCount = Math.max(0, MIN_SHEET_ROWS - prosagogesList.length);
  const emptyRows = Array.from({ length: emptyRowsCount }, (_, i) => i);

  const secretaryName = shift.officers?.grammateasName || 'ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ';
  const secretaryRank = shift.officers?.grammateasRank || 'ΑΡΧΙΦΥΛΑΚΑΣ';
  const supervisorName = shift.officers?.proistamenosName || 'ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ';
  const supervisorRank = shift.officers?.proistamenosRank || 'Υ/Β';

  return (
    <div className="space-y-6">
      {/* Top Action Bar (Hidden on Print) */}
      <div className="print:hidden bg-slate-900/90 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shadow-md">
            <ClipboardList className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
              ΑΝΑΛΥΣΗ ΠΡΟΣΑΓΩΓΩΝ ({shiftChangeLabel})
            </h2>
            <p className="text-xs text-slate-300">
              Σύνολο Ατόμων: <span className="font-bold text-white font-mono">{totalCount}</span> | Ημεδαποί: <span className="font-bold text-amber-300 font-mono">{imedapoiCount}</span> | Αλλοδαποί: <span className="font-bold text-amber-300 font-mono">{allodapoiCount}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Add Prosagogi Button */}
          {shift.isLocked ? (
            <div className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/15 text-red-300 rounded-xl text-xs font-bold border border-red-500/30">
              <Lock className="w-3.5 h-3.5" />
              <span>Κλειδωμένη</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-950/60 border border-amber-400/40 transition cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Νέα Προσαγωγή</span>
            </button>
          )}

          {/* Print Button */}
          <button
            type="button"
            onClick={handlePrint}
            title="Εκτύπωση Φύλλου Προσαγωγών (Ctrl + P)"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-950/60 border border-blue-400/40 transition cursor-pointer active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>Εκτύπωση Προσαγωγών</span>
          </button>
        </div>
      </div>

      {/* Official Sheet Container (Screen & Print Perfect) */}
      <div className="flex justify-center w-full overflow-x-auto py-2">
        <div
          ref={printRef}
          id="prosagoges-official-sheet"
          className="bg-white text-black p-6 sm:p-8 rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-[820px] min-w-[720px] border border-slate-300 font-sans print:p-0 print:m-0 print:border-none print:shadow-none print:max-w-none print:w-full print:rounded-none"
          style={{
            backgroundColor: '#ffffff',
            color: '#000000',
          }}
        >
          {/* Main Document Table */}
          <table className="w-full border-collapse border border-black text-black select-text" style={{ borderCollapse: 'collapse', borderColor: '#000000' }}>
            <thead>
              {/* Top Title Row (Light Blue Fill) */}
              <tr>
                <th
                  colSpan={6}
                  className="border border-black py-2.5 px-3 text-center font-bold text-sm sm:text-base uppercase tracking-wide"
                  style={{
                    backgroundColor: '#d0e1f9',
                    color: '#000000',
                    border: '1px solid #000000',
                  }}
                >
                  ΑΝΑΛΥΣΗ ΠΡΟΣΑΓΩΓΩΝ {shiftChangeLabel} ΠΕΡΙΠΟΛΙΚΩΝ
                </th>
              </tr>

              {/* Date & Schedule Row (Single unified row centered across the sheet) */}
              <tr>
                <th
                  colSpan={6}
                  className="border border-black py-1.5 px-4 text-center font-bold text-xs uppercase"
                  style={{ backgroundColor: '#ffffff', border: '1px solid #000000', color: '#000000' }}
                >
                  <span className="inline-flex items-center justify-center gap-6 sm:gap-10">
                    <span>
                      ΗΜΕΡΟΜΗΝΙΑ: <span className="font-mono font-bold">{shift.date || '17/09/2026'}</span>
                    </span>
                    <span>
                      ΩΡΑΡΙΟ: <span className="font-mono font-bold">{shift.timeRange || (shift.shiftType === 'MORNING' ? '05:30-13:00' : shift.shiftType === 'AFTERNOON' ? '13:30-21:00' : '21:00-05:30')}</span>
                    </span>
                  </span>
                </th>
              </tr>

              {/* 6 Column Headers (Light Blue Fill matching PDF) */}
              <tr style={{ backgroundColor: '#d0e1f9' }}>
                <th
                  className="border border-black py-1.5 px-2 text-center font-bold text-xs uppercase"
                  style={{ width: '11%', border: '1px solid #000000', backgroundColor: '#d0e1f9', color: '#000000' }}
                >
                  ΩΡΑ
                </th>
                <th
                  className="border border-black py-1.5 px-2 text-center font-bold text-xs uppercase"
                  style={{ width: '13%', border: '1px solid #000000', backgroundColor: '#d0e1f9', color: '#000000' }}
                >
                  ΚΩΔΙΚΟΣ
                </th>
                <th
                  className="border border-black py-1.5 px-2 text-center font-bold text-xs uppercase"
                  style={{ width: '27%', border: '1px solid #000000', backgroundColor: '#d0e1f9', color: '#000000' }}
                >
                  ΤΜΗΜΑ
                </th>
                <th
                  className="border border-black py-1.5 px-2 text-center font-bold text-xs uppercase"
                  style={{ width: '11%', border: '1px solid #000000', backgroundColor: '#d0e1f9', color: '#000000' }}
                >
                  ΑΡΙΘΜΟΣ
                </th>
                <th
                  className="border border-black py-1.5 px-2 text-center font-bold text-xs uppercase"
                  style={{ width: '16%', border: '1px solid #000000', backgroundColor: '#d0e1f9', color: '#000000' }}
                >
                  ΕΘΝΙΚΟΤΗΤΑ
                </th>
                <th
                  className="border border-black py-1.5 px-2 text-center font-bold text-xs uppercase"
                  style={{ width: '22%', border: '1px solid #000000', backgroundColor: '#d0e1f9', color: '#000000' }}
                >
                  ΠΑΡΑΤΗΡΗΣΕΙΣ
                </th>
              </tr>
            </thead>

            <tbody>
              {/* Recorded Prosagoges Rows */}
              {prosagogesList.map((item, idx) => (
                <tr
                  key={item.id || idx}
                  className="group hover:bg-amber-50/60 transition relative text-xs"
                  style={{ height: '28px' }}
                >
                  <td className="border border-black px-2 py-1 text-center font-mono font-medium align-middle" style={{ border: '1px solid #000000' }}>
                    {formatTo24Hour(item.time)}
                  </td>
                  <td className="border border-black px-2 py-1 text-center font-bold align-middle" style={{ border: '1px solid #000000' }}>
                    {(item.stationCode || '').replace(/\/Α$/i, '').trim()}
                  </td>
                  <td className="border border-black px-2 py-1 text-center font-medium align-middle" style={{ border: '1px solid #000000' }}>
                    {item.department}
                  </td>
                  <td className="border border-black px-2 py-1 text-center font-mono font-bold align-middle" style={{ border: '1px solid #000000' }}>
                    {item.count}
                  </td>
                  <td className="border border-black px-2 py-1 text-center font-medium align-middle" style={{ border: '1px solid #000000' }}>
                    {item.nationality || (item.category === 'ΗΜΕΔΑΠΟΣ' ? 'ΕΛΛΗΝΙΚΗ' : '')}
                  </td>
                  <td className="border border-black px-2 py-1 text-center align-middle relative" style={{ border: '1px solid #000000' }}>
                    <div className="flex items-center justify-center gap-1">
                      <span className="truncate">{item.remarks || ''}</span>
                      
                      {/* On-screen Hover Actions (Hidden on Print) */}
                      {!shift.isLocked && (
                        <div className="print:hidden absolute right-1 hidden group-hover:flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="Επεξεργασία"
                            className="p-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded transition cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteProsagogi(item.id);
                            }}
                            title="Διαγραφή"
                            className="p-1 bg-red-100 hover:bg-red-200 text-red-700 rounded transition cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty Rows Padding to Fill Out the Official A4 Sheet */}
              {emptyRows.map((_, i) => (
                <tr key={`empty-${i}`} style={{ height: '28px' }}>
                  <td className="border border-black px-2 py-1 text-center align-middle" style={{ border: '1px solid #000000' }}>&nbsp;</td>
                  <td className="border border-black px-2 py-1 text-center align-middle" style={{ border: '1px solid #000000' }}>&nbsp;</td>
                  <td className="border border-black px-2 py-1 text-center align-middle" style={{ border: '1px solid #000000' }}>&nbsp;</td>
                  <td className="border border-black px-2 py-1 text-center align-middle" style={{ border: '1px solid #000000' }}>&nbsp;</td>
                  <td className="border border-black px-2 py-1 text-center align-middle" style={{ border: '1px solid #000000' }}>&nbsp;</td>
                  <td className="border border-black px-2 py-1 text-center align-middle" style={{ border: '1px solid #000000' }}>&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Footer Signatures Area matching PDF */}
          <div
            id="prosagoges-signatures-block"
            className="mt-8 pt-4 flex justify-between items-start text-center font-bold text-xs uppercase select-text"
          >
            {/* Left Signature: ΓΡΑΜΜΑΤΕΑΣ */}
            <div className="w-5/12 flex flex-col items-center">
              <span className="text-sm tracking-wider font-extrabold">-Ο-</span>
              <span className="mt-1 tracking-wide font-extrabold">ΓΡΑΜΜΑΤΕΑΣ {shiftChangeLabel}</span>
              
              {/* Signature Visual Matching Uploaded Scan */}
              <div className="h-16 w-44 flex items-center justify-center my-0.5 select-none">
                <SecretarySignatureSVG className="w-44 h-16" />
              </div>

              <span className="font-extrabold text-[12px] text-black tracking-wide">
                {shift.officers?.grammateasName || 'ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ'}
              </span>
              <span className="font-extrabold text-[11px] text-black tracking-wider mt-0.5">
                {shift.officers?.grammateasRank || 'ΑΡΧΙΦΥΛΑΚΑΣ'}
              </span>
            </div>

            {/* Right Signature: ΠΡΟΪΣΤΑΜΕΝΟΣ */}
            <div className="w-5/12 flex flex-col items-center">
              <span className="text-sm tracking-wider font-extrabold">-Ο-</span>
              <span className="mt-1 tracking-wide font-extrabold">ΠΡΟΪΣΤΑΜΕΝΟΣ {shiftChangeLabel}</span>
              
              {/* Signature Visual Matching Uploaded Scan */}
              <div className="h-16 w-44 flex items-center justify-center my-0.5 select-none">
                <SupervisorSignatureSVG className="w-44 h-16" />
              </div>

              <span className="font-extrabold text-[12px] text-black tracking-wide">
                {shift.officers?.proistamenosName || 'ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ'}
              </span>
              <span className="font-extrabold text-[11px] text-black tracking-wider mt-0.5">
                {shift.officers?.proistamenosRank || 'Υ/Β'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Νέα / Επεξεργασία Προσαγωγής */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-amber-950/80 text-white px-5 py-4 flex items-center justify-between border-b border-white/10 shrink-0">
              <h3 className="font-bold text-base flex items-center gap-2 text-white">
                <ClipboardList className="w-5 h-5 text-amber-400" />
                {editingItem ? 'Επεξεργασία Προσαγωγής' : 'Νέα Προσαγωγή (Φύλλο)'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitProsagogi} className="p-5 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Ώρα (24ωρο) <span className="text-red-400 font-extrabold">*</span>
                  </label>
                  <TimeInput24
                    value={formData.time || ''}
                    onChange={val => setFormData(prev => ({ ...prev, time: val }))}
                    className={`w-full bg-slate-950 border ${!isTimeValid ? 'border-red-500/50' : 'border-white/15'} rounded-xl px-3 py-2 text-sm text-white font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Σταθμός (Ενεργοί Βάρδιας) <span className="text-amber-400 font-extrabold">*</span>
                  </label>
                  <select
                    required
                    value={formData.stationCode || stationOptions[0]}
                    onChange={e => setFormData(prev => ({ ...prev, stationCode: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white font-bold focus:border-amber-400 focus:outline-hidden"
                  >
                    {aStations.length > 0 && (
                      <optgroup label="Α' ΚΕΝΤΡΟ" className="bg-slate-900 text-amber-300 font-bold">
                        {aStations.map(code => (
                          <option key={`a-${code}`} value={code} className="bg-slate-950 text-white font-semibold">
                            {code}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {bStations.length > 0 && (
                      <optgroup label="Β' ΚΕΝΤΡΟ" className="bg-slate-900 text-blue-300 font-bold">
                        {bStations.map(code => (
                          <option key={`b-${code}`} value={code} className="bg-slate-950 text-white font-semibold">
                            {code}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {eStations.length > 0 && (
                      <optgroup label="Ε' ΚΕΝΤΡΟ" className="bg-slate-900 text-purple-300 font-bold">
                        {eStations.map(code => (
                          <option key={`e-${code}`} value={code} className="bg-slate-950 text-white font-semibold">
                            {code}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {akinhtaStations.length > 0 && (
                      <optgroup label="ΑΚΙΝΗΤΑ / ΕΙΔΙΚΑ" className="bg-slate-900 text-emerald-300 font-bold">
                        {akinhtaStations.map(code => (
                          <option key={`ak-${code}`} value={code} className="bg-slate-950 text-white font-semibold">
                            {code}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {workingStations.length === 0 && (
                      fallbackStations.map(code => (
                        <option key={code} value={code} className="bg-slate-950 text-white">
                          {code}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <DepartmentSelector
                  value={formData.department || ''}
                  onChange={val => setFormData(prev => ({ ...prev, department: val }))}
                  required={true}
                  placeholder="Επιλέξτε ή πληκτρολογήστε Τμήμα (π.χ. Α.Τ. ΣΥΝΤΑΓΜΑΤΟΣ)"
                />
                {!isDeptValid && (
                  <p className="text-[11px] text-red-400 mt-1 font-semibold">Υποχρεωτικό πεδίο: Παρακαλώ επιλέξτε ή πληκτρολογήστε Τμήμα</p>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-300">
                      Αριθμός Ατόμων <span className="text-red-400 font-extrabold">*</span>
                    </label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5, 6].map(n => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => handleCountChange(n)}
                          className={`w-7 h-7 rounded-lg font-mono font-bold text-xs border transition active:scale-95 flex items-center justify-center cursor-pointer ${
                            formData.count === n
                              ? 'bg-amber-400 border-amber-300 text-slate-950 font-black shadow-sm'
                              : 'bg-slate-950/60 border-white/15 text-slate-300 hover:text-white'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={formData.count || ''}
                    onChange={e => handleCountChange(parseInt(e.target.value) || 1)}
                    placeholder="π.χ. 1"
                    className={`w-full bg-slate-950 border ${!isCountValid ? 'border-red-500/50' : 'border-white/15'} rounded-xl px-3 py-2 text-sm text-white font-mono font-bold text-center`}
                  />
                  {!isCountValid && (
                    <p className="text-[10px] text-red-400 mt-0.5 font-semibold">Απαιτείται αριθμός ≥ 1</p>
                  )}
                </div>

                {formData.count === 1 ? (
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Εθνικότητα <span className="text-red-400 font-extrabold">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      autoCapitalize="characters"
                      value={formData.persons?.[0]?.nationality || formData.nationality || ''}
                      onChange={e => {
                        const nat = e.target.value.toUpperCase();
                        const imed = !nat || nat.includes('ΕΛΛ') || nat === 'ΗΜΕΔΑΠΟΣ' || nat === 'ΕΛΛΗΝΑΣ' || nat === 'ΕΛΛΗΝΙΔΑ';
                        const updated = [{ nationality: nat, category: (imed ? 'ΗΜΕΔΑΠΟΣ' : 'ΑΛΛΟΔΑΠΟΣ') as any, remarks: formData.persons?.[0]?.remarks || '' }];
                        setFormData(prev => ({
                          ...prev,
                          persons: updated,
                          nationality: nat,
                          category: imed ? 'ΗΜΕΔΑΠΟΣ' : 'ΑΛΛΟΔΑΠΟΣ',
                        }));
                      }}
                      placeholder="π.χ. ΕΛΛΗΝΙΚΗ, ΑΛΒΑΝΙΚΗ"
                      className={`w-full bg-slate-950 border ${!isNationalityValid ? 'border-red-500/50' : 'border-white/15'} rounded-xl px-3 py-2 text-sm text-white font-semibold`}
                    />
                    {!isNationalityValid && (
                      <p className="text-[10px] text-red-400 mt-0.5 font-semibold">Υποχρεωτικό πεδίο</p>
                    )}

                    {/* Quick nationality chips */}
                    <div className="flex flex-wrap gap-1 pt-1.5">
                      {COMMON_NATIONALITIES.map(nat => (
                        <button
                          key={nat}
                          type="button"
                          onClick={() => {
                            const imed = nat === 'ΕΛΛΗΝΙΚΗ';
                            const updated = [{ nationality: nat, category: (imed ? 'ΗΜΕΔΑΠΟΣ' : 'ΑΛΛΟΔΑΠΟΣ') as any, remarks: formData.persons?.[0]?.remarks || '' }];
                            setFormData(prev => ({
                              ...prev,
                              persons: updated,
                              nationality: nat,
                              category: imed ? 'ΗΜΕΔΑΠΟΣ' : 'ΑΛΛΟΔΑΠΟΣ',
                            }));
                          }}
                          className={`px-2 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                            (formData.persons?.[0]?.nationality || formData.nationality) === nat
                              ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow-sm'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {nat}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between pb-1 border-b border-white/10">
                      <span className="text-xs font-bold text-amber-300">
                        Εθνικότητα ανά Άτομο ({formData.count} άτομα):
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Θα δημιουργηθούν ξεχωριστές σειρές
                      </span>
                    </div>

                    <div className="space-y-2">
                      {formData.persons?.map((person, idx) => {
                        const isImed = person.nationality ? (person.nationality.includes('ΕΛΛ') || person.nationality === 'ΗΜΕΔΑΠΟΣ' || person.nationality === 'ΕΛΛΗΝΑΣ' || person.nationality === 'ΕΛΛΗΝΙΔΑ') : (person.category === 'ΗΜΕΔΑΠΟΣ');
                        return (
                          <div
                            key={idx}
                            className="p-2.5 bg-slate-950/70 border border-white/15 rounded-xl space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                <span className="w-4 h-4 rounded-full bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-[10px] font-mono text-amber-200 font-bold">
                                  {idx + 1}
                                </span>
                                {idx + 1}ο Άτομο:
                              </span>
                              {person.nationality ? (
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                  isImed ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30' : 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
                                }`}>
                                  {isImed ? 'ΗΜΕΔΑΠΟΣ' : 'ΑΛΛΟΔΑΠΟΣ'}
                                </span>
                              ) : null}
                            </div>

                            <input
                              type="text"
                              required
                              autoCapitalize="characters"
                              placeholder="π.χ. ΕΛΛΗΝΙΚΗ, ΑΛΒΑΝΙΚΗ..."
                              value={person.nationality || ''}
                              onChange={e => {
                                const nat = e.target.value.toUpperCase();
                                const imed = !nat || nat.includes('ΕΛΛ') || nat === 'ΗΜΕΔΑΠΟΣ' || nat === 'ΕΛΛΗΝΑΣ' || nat === 'ΕΛΛΗΝΙΔΑ';
                                const list = [...(formData.persons || [])];
                                list[idx] = {
                                  ...list[idx],
                                  nationality: nat,
                                  category: imed ? 'ΗΜΕΔΑΠΟΣ' : 'ΑΛΛΟΔΑΠΟΣ',
                                };
                                setFormData(prev => ({ ...prev, persons: list }));
                              }}
                              className="w-full bg-slate-900 border border-white/20 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold"
                            />

                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {COMMON_NATIONALITIES.map(nat => (
                                <button
                                  key={nat}
                                  type="button"
                                  onClick={() => {
                                    const imed = nat === 'ΕΛΛΗΝΙΚΗ';
                                    const list = [...(formData.persons || [])];
                                    list[idx] = {
                                      ...list[idx],
                                      nationality: nat,
                                      category: imed ? 'ΗΜΕΔΑΠΟΣ' : 'ΑΛΛΟΔΑΠΟΣ',
                                    };
                                    setFormData(prev => ({ ...prev, persons: list }));
                                  }}
                                  className={`px-1.5 py-0.5 text-[10px] rounded border font-semibold transition active:scale-95 cursor-pointer ${
                                    person.nationality === nat
                                      ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow-sm'
                                      : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                                  }`}
                                >
                                  {nat}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Παρατηρήσεις / Αιτία</label>
                <textarea
                  rows={2}
                  value={formData.remarks || ''}
                  onChange={e => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                  placeholder="π.χ. Έλεγχος στοιχείων, στερούμενος νομιμοποιητικών εγγράφων..."
                  className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              {!isFormValid && (
                <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-2.5 text-center">
                  <p className="text-[11px] font-bold text-red-300">
                    Συμπληρώστε τα υποχρεωτικά πεδία: Ώρα, Τμήμα, Αριθμό και Εθνικότητα για να ενεργοποιηθεί η αποθήκευση.
                  </p>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-semibold border border-white/10 transition cursor-pointer"
                >
                  Ακύρωση
                </button>
                <button
                  type="submit"
                  disabled={!isFormValid}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition shadow-lg ${
                    isFormValid
                      ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950/60 border border-amber-400/40 cursor-pointer active:scale-95'
                      : 'bg-slate-800 text-slate-500 border border-white/5 cursor-not-allowed opacity-50'
                  }`}
                >
                  {editingItem ? 'Ενημέρωση' : 'Αποθήκευση'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Embedded Print CSS to ensure 100% faithful single-page printout (1 φύλλο μονής όψης) */}
      <style>{`
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
          body * {
            visibility: hidden !important;
          }
          #prosagoges-official-sheet, #prosagoges-official-sheet * {
            visibility: visible !important;
          }
          #prosagoges-official-sheet {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: auto !important;
            height: auto !important;
            margin: 0 !important;
            padding: 4mm 6mm !important;
            box-shadow: none !important;
            border: none !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #prosagoges-official-sheet table {
            width: 100% !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          #prosagoges-official-sheet th {
            padding: 3px 4px !important;
            font-size: 11px !important;
          }
          #prosagoges-official-sheet td {
            padding: 2px 4px !important;
            font-size: 10px !important;
            line-height: 1.2 !important;
          }
          #prosagoges-official-sheet tr {
            height: 22px !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          #prosagoges-signatures-block {
            margin-top: 12px !important;
            padding-top: 6px !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          #prosagoges-signatures-block svg {
            height: 48px !important;
            width: auto !important;
          }
          @page {
            size: A4 portrait;
            margin: 5mm 6mm;
          }
        }
      `}</style>
    </div>
  );
};
