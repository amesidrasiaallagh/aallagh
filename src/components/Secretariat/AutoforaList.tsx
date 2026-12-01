import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { AutoforoArrestEntry, ArresteePerson } from '../../types';
import { OFFENSE_CATEGORIES } from '../../data/defaultData';
import { normalizeStationCode, getCurrentTime24, formatTo24Hour } from '../../utils/textUtils';
import { TimeInput24 } from '../Common/TimeInput24';
import { DepartmentSelector } from '../Common/DepartmentSelector';
import {
  AutoforoSpecializedFields,
  formatWeaponReason,
  formatDrugReason,
  formatRobberyReason,
  formatTheftReason,
} from '../Common/AutoforoSpecializedFields';
import { formatSubdirectionText, isLikelyFemaleName } from './ArrestsCopyPasteView';
import {
  ShieldAlert,
  Plus,
  Trash2,
  Edit2,
  Copy,
  Check,
  Clock,
  MapPin,
  Building,
} from 'lucide-react';

export const AutoforaList: React.FC = () => {
  const { shift, addOrUpdateAutoforo, deleteAutoforo } = useShift();
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<AutoforoArrestEntry | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<AutoforoArrestEntry>>({
    time: getCurrentTime24(),
    stationCode: 'Α 1-1',
    location: '',
    competentDepartment: '',
    offenseCategory: 'ΚΛΟΠΗ',
    offenseTitle: 'ΚΛΟΠΗ',
    arrestCount: 1,
    arrestees: [
      {
        fullName: '',
        fatherName: '',
        birthYear: '',
        birthPlace: '',
        nationality: 'ΕΛΛΗΝΙΚΗ',
        detailsReason: '',
      },
    ],
    dispatchText: '',
    status: 'CONFIRMED',
  });

  const openCreateModal = () => {
    if (shift.isLocked) return;
    setEditingItem(null);
    setFormData({
      id: `auto-${Date.now()}`,
      orderNumber: shift.autofora.length + 1,
      time: getCurrentTime24(),
      stationCode: 'Α 1-1',
      location: '',
      competentDepartment: '',
      offenseCategory: 'ΚΛΟΠΗ',
      offenseTitle: 'ΚΛΟΠΗ',
      arrestCount: 1,
      arrestees: [
        {
          fullName: '',
          fatherName: '',
          birthYear: '',
          birthPlace: '',
          nationality: 'ΕΛΛΗΝΙΚΗ',
          detailsReason: '',
        },
      ],
      dispatchText: '',
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    });
    setShowModal(true);
  };

  const openEditModal = (item: AutoforoArrestEntry) => {
    if (shift.isLocked) return;
    setEditingItem(item);
    const editData: Partial<AutoforoArrestEntry> = {
      ...item,
      time: formatTo24Hour(item.time),
      arrestees: item.arrestees && item.arrestees.length > 0 ? item.arrestees.map(p => ({
        ...p,
        gender: p.gender || (isLikelyFemaleName(p.fullName || '') ? 'FEMALE' : 'MALE')
      })) : [
        {
          fullName: '',
          fatherName: '',
          birthYear: '',
          birthPlace: '',
          nationality: 'ΕΛΛΗΝΙΚΗ',
          gender: 'MALE',
          detailsReason: item.offenseTitle || item.offenseCategory || '',
        }
      ]
    };
    editData.dispatchText = generateDispatchText(editData);
    setFormData(editData);
    setShowModal(true);
  };

  const generateDispatchText = (currentData: Partial<AutoforoArrestEntry>) => {
    return formatSubdirectionText(currentData);
  };

  const handleArresteeChange = (index: number, field: keyof ArresteePerson, val: any) => {
    const list = [...(formData.arrestees || [])];
    if (list[index]) {
      list[index] = { ...list[index], [field]: val };
      if (field === 'fullName' && !list[index].gender) {
        list[index].gender = isLikelyFemaleName(val) ? 'FEMALE' : 'MALE';
      }
      const updated = { ...formData, arrestees: list };
      updated.dispatchText = generateDispatchText(updated);
      setFormData(updated);
    }
  };

  const handleCountChange = (newCount: number) => {
    const count = Math.max(1, newCount);
    const list = [...(formData.arrestees || [])];
    while (list.length < count) {
      list.push({
        fullName: '',
        fatherName: '',
        birthYear: '',
        birthPlace: '',
        nationality: 'ΕΛΛΗΝΙΚΗ',
        gender: 'MALE',
        detailsReason: '',
      });
    }
    if (list.length > count) {
      list.splice(count);
    }
    const updated = { ...formData, arrestCount: count, arrestees: list };
    updated.dispatchText = generateDispatchText(updated);
    setFormData(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.location || !formData.stationCode) return;

    const finalItem: AutoforoArrestEntry = {
      id: formData.id || `auto-${Date.now()}`,
      orderNumber: formData.orderNumber || shift.autofora.length + 1,
      time: formatTo24Hour(formData.time),
      stationCode: normalizeStationCode(formData.stationCode || 'Α 1-1'),
      location: formData.location || '',
      competentDepartment: formData.competentDepartment || '',
      offenseCategory: formData.offenseCategory || 'ΚΛΟΠΗ',
      offenseTitle: formData.offenseTitle || 'ΚΛΟΠΗ',
      arrestCount: formData.arrestCount || 1,
      arrestees: formData.arrestees || [],
      dispatchText: formData.dispatchText || generateDispatchText(formData),
      status: formData.status || 'CONFIRMED',
      createdAt: formData.createdAt || new Date().toISOString(),
    };

    await addOrUpdateAutoforo(finalItem);
    setShowModal(false);
  };

  const copyDispatchText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyAllForWordBulletin = () => {
    if (shift.autofora.length === 0) return;
    let fullBulletin = `ΕΝΗΜΕΡΩΤΙΚΟ ΔΕΛΤΙΟ ΣΥΛΛΗΨΕΩΝ\n`;
    fullBulletin += `ΗΜΕΡΟΜΗΝΙΑ: ${shift.date} | ΒΑΡΔΙΑ: ${shift.timeRange}\n`;
    fullBulletin += `ΣΥΝΟΛΟ ΣΥΛΛΗΨΕΩΝ: ${shift.autofora.reduce((sum, a) => sum + a.arrestCount, 0)}\n\n`;

    shift.autofora.forEach((item, index) => {
      fullBulletin += `${index + 1}. ΩΡΑ: ${item.time} | ΣΤΑΘΜΟΣ: ${item.stationCode} | ΤΜΗΜΑ: ${item.competentDepartment} | ΤΟΠΟΣ: ${item.location}\n`;
      fullBulletin += `${item.dispatchText}\n\n`;
    });

    navigator.clipboard.writeText(fullBulletin);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 3000);
  };

  const allStations = Array.from(
    new Set([
      ...shift.stations.aKentros.map(normalizeStationCode),
      ...shift.stations.bKentros.map(normalizeStationCode),
      ...shift.stations.eKentros.map(normalizeStationCode),
      ...shift.stations.akinhta.map(a => normalizeStationCode(a.code)),
    ])
  );

  const totalArrests = shift.autofora.reduce((sum, a) => sum + a.arrestCount, 0);

  return (
    <div className="space-y-4">
      {/* Header Banner & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/5 backdrop-blur-xl p-4 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-red-500/20 border border-red-400/30 flex items-center justify-center shadow-lg shadow-red-950/50">
            <ShieldAlert className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-wide">
                ΣΥΛΛΗΨΕΙΣ ΑΥΤΟΦΩΡΟΥ
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-red-500/20 text-red-300 border border-red-400/30">
                {totalArrests} {totalArrests === 1 ? 'άτομο' : 'άτομα'} ({shift.autofora.length} περιστατικά)
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Καταγραφή συμβάντων για το επίσημο δελτίο της Υποδιεύθυνσης
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={copyAllForWordBulletin}
            disabled={shift.autofora.length === 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition shadow-lg backdrop-blur-md border ${
              copiedAll
                ? 'bg-emerald-600 text-white border-emerald-400/40 shadow-emerald-950/50'
                : 'bg-indigo-600/85 hover:bg-indigo-500 text-white border-indigo-400/30 shadow-indigo-950/50 disabled:opacity-50 disabled:pointer-events-none'
            }`}
            title="Αντιγραφή όλων των συμβάντων για το επίσημο αρχείο Word"
          >
            {copiedAll ? (
              <>
                <Check className="w-4 h-4 text-emerald-200" />
                <span>Αντιγράφηκε για Word!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-indigo-200" />
                <span>Αντιγραφή Όλων για Word (1-Click)</span>
              </>
            )}
          </button>

          {shift.isLocked ? (
            <div className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs font-bold">
              <Lock className="w-3.5 h-3.5" />
              <span>Κλειδωμένη Βάρδια</span>
            </div>
          ) : (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-1.5 px-4 py-2 bg-red-600/85 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-red-900/40 border border-red-400/30 backdrop-blur-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Νέο Αυτόφωρο</span>
            </button>
          )}
        </div>
      </div>

      {/* List of Arrests */}
      {shift.autofora.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-10 text-center text-slate-400 shadow-2xl space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-center mx-auto text-slate-500">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-200">
            Δεν υπάρχουν καταγεγραμμένες συλλήψεις
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Οι συλλήψεις που καταχωρούνται από τα περιπολικά μέσω του portal εμφανίζονται αυτόματα εδώ.
          </p>
          {!shift.isLocked && (
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600/80 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition border border-red-400/30 shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Καταχώρηση Συμβάντος
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {shift.autofora.map((item, index) => (
            <div
              key={item.id}
              className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl hover:border-red-400/30 transition overflow-hidden"
            >
              <div className="bg-slate-900/85 backdrop-blur-md text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center font-bold font-mono text-xs shadow-md border border-red-400/40">
                    {item.orderNumber || index + 1}
                  </span>
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>{item.time}</span>
                  </div>
                  <span className="text-white/20">•</span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-300 font-mono font-bold">
                    {(item.stationCode || '').replace(/\/Α$/i, '').trim()}
                  </span>
                  <span className="text-white/20">•</span>
                  <span className="font-extrabold text-red-300">
                    {item.arrestCount} {item.arrestCount === 1 ? 'άτομο' : 'άτομα'} ({item.offenseTitle || item.offenseCategory})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyDispatchText(item.id, item.dispatchText)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/15 text-slate-100 rounded-xl text-xs font-bold border border-white/10 transition backdrop-blur-md shadow-xs cursor-pointer"
                    title="Αντιγραφή κειμένου για το Word"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-bold">Αντιγράφηκε!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-300" />
                        <span>Αντιγραφή</span>
                      </>
                    )}
                  </button>
                  {shift.isLocked ? (
                    <span className="text-[10px] text-slate-500 font-mono italic px-2">Κλειδωμένο</span>
                  ) : (
                    <>
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition cursor-pointer"
                        title="Επεξεργασία"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteAutoforo(item.id)}
                        className="p-2 text-slate-400 hover:text-red-400 rounded-xl hover:bg-white/10 transition cursor-pointer"
                        title="Διαγραφή"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="space-y-3 border-r border-white/10 pr-4">
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">Τοποθεσία:</span>
                    <span className="font-bold text-slate-100 flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      {item.location}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">Αρμόδιο Τμήμα:</span>
                    <span className="font-bold text-blue-300 flex items-center gap-1.5 mt-1">
                      <Building className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      {item.competentDepartment}
                    </span>
                  </div>
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                      Κείμενο Ενημερωτικού Δελτίου:
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Έτοιμο για επικόλληση στο επίσημο Word
                    </span>
                  </div>
                  <div className="p-4 bg-slate-950/70 rounded-2xl border border-white/10 font-mono text-xs text-slate-100 whitespace-pre-wrap leading-relaxed shadow-inner">
                    {item.dispatchText}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Creating / Editing Autoforo */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
          <div className="bg-slate-900/90 backdrop-blur-2xl rounded-3xl max-w-2xl w-full shadow-2xl border border-white/15 overflow-hidden my-8">
            <div className="bg-slate-950/80 text-white px-6 py-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-400" />
                <h3 className="font-bold text-sm tracking-wide text-white">
                  {editingItem ? 'Επεξεργασία Συμβάντος Αυτοφώρου' : 'Καταχώρηση Νέου Αυτοφώρου'}
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 font-bold transition"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TimeInput24
                  value={formData.time || ''}
                  onChange={t => {
                    const updated = { ...formData, time: t };
                    setFormData(updated);
                  }}
                  themeColor="red"
                  label="Ώρα:"
                />
                <div>
                  <label className="block text-slate-300 font-semibold mb-1 text-xs sm:text-sm">Σταθμός:</label>
                  <select
                    value={formData.stationCode}
                    onChange={e => {
                      const updated = { ...formData, stationCode: e.target.value };
                      updated.dispatchText = generateDispatchText(updated);
                      setFormData(updated);
                    }}
                    className="w-full min-h-[46px] px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl text-white font-bold focus:border-red-400 focus:outline-hidden"
                  >
                    {allStations.map(code => (
                      <option key={code} value={code} className="bg-slate-900 text-white">
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1 text-xs sm:text-sm">Συλληφθέντες:</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.arrestCount}
                    onChange={e => handleCountChange(parseInt(e.target.value, 10))}
                    className="w-full min-h-[46px] px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl text-white font-bold text-center focus:border-red-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Τοποθεσία (Οδός, Αριθμός ή Σημείο):
                  </label>
                  <input
                    type="text"
                    placeholder="π.χ. ΠΛΑΤΕΙΑ ΣΥΝΤΑΓΜΑΤΟΣ"
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value.toUpperCase() })}
                    required
                    className="w-full px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl font-semibold text-white focus:border-red-400 focus:outline-hidden"
                  />
                </div>
                <div className="sm:col-span-2">
                  <DepartmentSelector
                    value={formData.competentDepartment || ''}
                    onChange={dept => setFormData({ ...formData, competentDepartment: dept })}
                    label="Αρμόδιο Τμήμα (Τ.Δ.Ε.Ε. / Α.Τ. / ΥΠ/ΝΣΗ / Τ.Τ.):"
                    required
                    themeColor="indigo"
                    idPrefix="autofora-sec"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Κατηγορία Αδικήματος:
                  </label>
                  <select
                    value={formData.offenseCategory}
                    onChange={e => {
                      const updated = { ...formData, offenseCategory: e.target.value };
                      if (!updated.offenseTitle) updated.offenseTitle = e.target.value;
                      updated.dispatchText = generateDispatchText(updated);
                      setFormData(updated);
                    }}
                    className="w-full px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl font-semibold text-white focus:border-red-400 focus:outline-hidden"
                  >
                    {OFFENSE_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id} className="bg-slate-900 text-white">
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Συγκεκριμένο Αδίκημα (Τίτλος):
                  </label>
                  <input
                    type="text"
                    placeholder="π.χ. ΚΛΟΠΗ ΔΙΚΥΚΛΟΥ"
                    value={formData.offenseTitle}
                    onChange={e => {
                      const updated = { ...formData, offenseTitle: e.target.value.toUpperCase() };
                      updated.dispatchText = generateDispatchText(updated);
                      setFormData(updated);
                    }}
                    required
                    className="w-full px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl font-semibold text-white focus:border-red-400 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Arrestees Form Cards */}
              <div className="space-y-3 border-t border-white/10 pt-3">
                <label className="block text-xs font-bold text-slate-200 uppercase tracking-wide">
                  Στοιχεία Συλληφθέντων ({formData.arrestees?.length || 1})
                </label>
                {formData.arrestees?.map((person, idx) => (
                  <div key={idx} className="p-3.5 bg-slate-950/50 border border-white/10 rounded-2xl space-y-2.5 text-xs backdrop-blur-md">
                    <div className="flex items-center justify-between font-bold text-red-300 pb-1.5 border-b border-white/10">
                      <span>Συλληφθείς #{idx + 1}</span>
                      <div className="flex items-center gap-2">
                        {/* Gender Selector */}
                        <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-white/15">
                          {(() => {
                            const isFemale = person.gender === 'FEMALE' || (!person.gender && isLikelyFemaleName(person.fullName || ''));
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleArresteeChange(idx, 'gender', 'MALE')}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                                    !isFemale
                                      ? 'bg-blue-600 text-white'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  👨 Ο (ΑΝΔΡΑΣ)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleArresteeChange(idx, 'gender', 'FEMALE')}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                                    isFemale
                                      ? 'bg-pink-600 text-white'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  👩 Η (ΓΥΝΑΙΚΑ)
                                </button>
                              </>
                            );
                          })()}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {person.nationality === 'ΕΛΛΗΝΙΚΗ' ? 'Ημεδαπός' : 'Αλλοδαπός'}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1">Ονοματεπώνυμο:</label>
                        <input
                          type="text"
                          placeholder="π.χ. ΓΕΩΡΓΙΟΥ ΝΙΚΟΛΑΟΣ"
                          value={person.fullName}
                          onChange={e => handleArresteeChange(idx, 'fullName', e.target.value)}
                          required
                          className="w-full px-3 py-1.5 bg-slate-900/80 border border-white/15 rounded-xl font-semibold text-white focus:border-red-400 focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1">Όνομα Πατρός:</label>
                        <input
                          type="text"
                          placeholder="π.χ. ΙΩΑΝΝΗΣ"
                          value={person.fatherName}
                          onChange={e => handleArresteeChange(idx, 'fatherName', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-900/80 border border-white/15 rounded-xl font-semibold text-white focus:border-red-400 focus:outline-hidden"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1">Έτος Γέννησης:</label>
                        <input
                          type="text"
                          placeholder="π.χ. 2000"
                          value={person.birthYear}
                          onChange={e => handleArresteeChange(idx, 'birthYear', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-900/80 border border-white/15 rounded-xl font-semibold text-white focus:border-red-400 focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1">Τόπος Γέννησης:</label>
                        <input
                          type="text"
                          placeholder="π.χ. ΑΘΗΝΑ"
                          value={person.birthPlace}
                          onChange={e => handleArresteeChange(idx, 'birthPlace', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-900/80 border border-white/15 rounded-xl font-semibold text-white focus:border-red-400 focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1">Υπηκοότητα:</label>
                        <input
                          type="text"
                          placeholder="π.χ. ΕΛΛΗΝΙΚΗ"
                          value={person.nationality}
                          onChange={e => handleArresteeChange(idx, 'nationality', e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-900/80 border border-white/15 rounded-xl font-semibold text-white focus:border-red-400 focus:outline-hidden"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">Αιτία / Λεπτομέρειες (προαιρετικό):</label>
                      <input
                        type="text"
                        placeholder="π.χ. για κλοπή της υπ' αριθμ. ΥΖ-951 Δ/Κ"
                        value={person.detailsReason}
                        onChange={e => handleArresteeChange(idx, 'detailsReason', e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-900/80 border border-white/15 rounded-xl text-white focus:border-red-400 focus:outline-hidden"
                      />
                    </div>

                    {/* Dedicated Conditional Window for Weapons, Narcotics, Robbery & Theft */}
                    <AutoforoSpecializedFields
                      offenseCategory={formData.offenseCategory || ''}
                      detailsReason={person.detailsReason || ''}
                      weaponType={person.weaponType || formData.weaponType || ''}
                      knifeLength={person.knifeLength || formData.knifeLength || ''}
                      drugType={person.drugType || formData.drugType || ''}
                      drugQuantity={person.drugQuantity || formData.drugQuantity || ''}
                      robberyType={person.robberyType || formData.robberyType || 'ΛΗΣΤΕΙΑ'}
                      robberyMethod={person.robberyMethod || formData.robberyMethod || ''}
                      robberyStolenItem={person.robberyStolenItem || formData.robberyStolenItem || ''}
                      theftType={person.theftType || formData.theftType || 'ΚΛΟΠΗ'}
                      theftFrom={person.theftFrom || formData.theftFrom || ''}
                      theftStolenItem={person.theftStolenItem || formData.theftStolenItem || ''}
                      onUpdateWeapon={(wType, kLen) => {
                        const list = [...(formData.arrestees || [])];
                        list[idx].weaponType = wType;
                        if (kLen !== undefined) {
                          list[idx].knifeLength = kLen;
                        }
                        const formatted = formatWeaponReason(wType, list[idx].knifeLength);
                        list[idx].detailsReason = formatted;
                        const updated = {
                          ...formData,
                          arrestees: list,
                          offenseCategory: 'ΟΠΛΑ',
                          offenseTitle: formatted,
                          weaponType: wType,
                          knifeLength: list[idx].knifeLength,
                        };
                        updated.dispatchText = generateDispatchText(updated);
                        setFormData(updated);
                      }}
                      onUpdateDrug={(dType, dQty) => {
                        const list = [...(formData.arrestees || [])];
                        list[idx].drugType = dType;
                        if (dQty !== undefined) {
                          list[idx].drugQuantity = dQty;
                        }
                        const formatted = formatDrugReason(dType, list[idx].drugQuantity);
                        list[idx].detailsReason = formatted;
                        const updated = {
                          ...formData,
                          arrestees: list,
                          offenseCategory: 'ΝΑΡΚΩΤΙΚΑ',
                          offenseTitle: formatted,
                          drugType: dType,
                          drugQuantity: list[idx].drugQuantity,
                        };
                        updated.dispatchText = generateDispatchText(updated);
                        setFormData(updated);
                      }}
                      onUpdateRobbery={(rType, rMethod, rStolen) => {
                        const formatted = formatRobberyReason(rType, rMethod, rStolen);
                        const list = [...(formData.arrestees || [])];
                        list[idx].robberyType = rType;
                        list[idx].robberyMethod = rMethod;
                        list[idx].robberyStolenItem = rStolen;
                        list[idx].detailsReason = formatted;
                        const updated = {
                          ...formData,
                          arrestees: list,
                          offenseCategory: 'ΛΗΣΤΕΙΑ',
                          offenseTitle: formatted,
                          robberyType: rType,
                          robberyMethod: rMethod,
                          robberyStolenItem: rStolen,
                        };
                        updated.dispatchText = generateDispatchText(updated);
                        setFormData(updated);
                      }}
                      onUpdateTheft={(tType, tFrom, tStolen) => {
                        const formatted = formatTheftReason(tType, tFrom, tStolen);
                        const list = [...(formData.arrestees || [])];
                        list[idx].theftType = tType;
                        list[idx].theftFrom = tFrom;
                        list[idx].theftStolenItem = tStolen;
                        list[idx].detailsReason = formatted;
                        const updated = {
                          ...formData,
                          arrestees: list,
                          offenseCategory: 'ΚΛΟΠΗ',
                          offenseTitle: formatted,
                          theftType: tType,
                          theftFrom: tFrom,
                          theftStolenItem: tStolen,
                        };
                        updated.dispatchText = generateDispatchText(updated);
                        setFormData(updated);
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Generated Dispatch Text Preview */}
              <div className="space-y-1.5 border-t border-white/10 pt-3">
                <label className="block text-xs font-bold text-slate-200 uppercase tracking-wide">
                  Προεπισκόπηση Κειμένου Δελτίου:
                </label>
                <textarea
                  rows={3}
                  value={formData.dispatchText}
                  onChange={e => setFormData({ ...formData, dispatchText: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl text-xs font-mono leading-relaxed text-white focus:border-red-400 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-bold border border-white/10 transition"
                >
                  Ακύρωση
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600/80 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-red-900/40 border border-red-400/30 backdrop-blur-md transition"
                >
                  Αποθήκευση
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
