import React, { useState, useEffect } from 'react';
import { useShift } from '../../context/ShiftContext';
import { ShiftForce, ShiftOfficers } from '../../types';
import { setLastSavedYparxousa } from '../../data/defaultData';
import { Users, Shield, Award, MapPin, Save, FileSignature } from 'lucide-react';
import { SecretarySignatureSVG } from '../Common/SecretarySignature';
import { SupervisorSignatureSVG } from '../Common/SupervisorSignature';

export const ForceManagement: React.FC = () => {
  const { shift, updateShiftMeta } = useShift();
  const [force, setForce] = useState<ShiftForce>({ ...shift.force });
  const [officers, setOfficers] = useState<ShiftOfficers>({ ...shift.officers });
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (shift) {
      setForce({ ...shift.force });
      setOfficers({ ...shift.officers });
    }
  }, [shift?.id, shift?.date, shift?.force?.yparxousa, shift?.force?.kolyomenoi, shift?.force?.seTomeis]);

  const handleForceChange = (field: 'yparxousa' | 'kolyomenoi' | 'seTomeis', val: number) => {
    const safeVal = isNaN(val) ? 0 : Math.max(0, val);
    const updated = { ...force, [field]: safeVal };

    // Auto calculate Παρούσα
    updated.parousa = Math.max(0, updated.yparxousa - updated.kolyomenoi);

    // Auto calculate Εσωτερική Υπηρεσία = Παρούσα - (Σε τομείς + Ακίνητοι)
    updated.esoterikiYpiresia = Math.max(0, updated.parousa - (updated.seTomeis + (updated.akinhtoi || 0)));

    setForce(updated);
  };

  const handleOfficerChange = (field: keyof ShiftOfficers, val: string) => {
    setOfficers(prev => ({ ...prev, [field]: val }));
  };

  const handleSave = async () => {
    if (typeof force.yparxousa === 'number' && force.yparxousa > 0) {
      setLastSavedYparxousa(force.yparxousa);
    }
    await updateShiftMeta({ force, officers });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Force Calculation Card */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        <div className="bg-slate-900/80 backdrop-blur-md text-white px-5 py-3.5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold tracking-wide text-white">
              ΚΑΤΑΣΤΑΣΗ ΔΥΝΑΜΗΣ ΒΑΡΔΙΑΣ
            </h2>
          </div>
          <span className="text-xs text-blue-300 font-mono bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-400/20">
            {shift.date} • {shift.timeRange}
          </span>
        </div>
        <div className="p-5 space-y-6">
          {/* Δύναμη Table in App Theme */}
          <div className="max-w-xl">
            <div className="border border-white/15 rounded-2xl overflow-hidden shadow-2xl bg-slate-900/90 backdrop-blur-xl">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-blue-600/30 text-white font-black text-center text-sm border-b border-white/15">
                    <th colSpan={2} className="py-3 tracking-widest uppercase">
                      ΚΑΤΑΣΤΑΣΗ ΠΑΡΟΥΣΑΣ & ΥΠΑΡΧΟΥΣΑΣ ΔΥΝΑΜΗΣ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* 1. ΠΑΡΟΥΣΑ (Calculated automatically = Υπάρχουσα - Κωλυόμενοι) */}
                  <tr className="border-b border-white/10 text-white font-bold bg-blue-500/10">
                    <td className="px-5 py-3 text-left text-xs font-black text-blue-200">1. ΠΑΡΟΥΣΑ</td>
                    <td className="px-4 py-2.5 text-center w-36 font-mono text-base font-black text-blue-300 border-l border-white/10 bg-slate-950/40">
                      {force.parousa}
                    </td>
                  </tr>
                  {/* Σε Τομείς */}
                  <tr className="border-b border-white/10 text-slate-200 hover:bg-white/5 transition">
                    <td className="px-8 py-2 text-left font-medium">Σε τομείς</td>
                    <td className="px-3 py-1.5 text-center w-36 border-l border-white/10 bg-slate-950/60">
                      <input
                        type="number"
                        min="0"
                        value={force.seTomeis}
                        onChange={e => handleForceChange('seTomeis', parseInt(e.target.value, 10))}
                        className="w-full text-center font-mono font-black text-base text-white bg-slate-900/80 border border-blue-400/40 focus:border-blue-400 rounded-lg py-1 focus:outline-hidden"
                      />
                    </td>
                  </tr>
                  {/* Ακίνητοι */}
                  <tr className="border-b border-white/10 text-slate-200">
                    <td className="px-8 py-2 text-left font-medium">Ακίνητοι</td>
                    <td className="px-3 py-2 text-center w-36 font-mono text-base font-black text-slate-300 border-l border-white/10 bg-slate-950/30">
                      {force.akinhtoi}
                    </td>
                  </tr>
                  {/* Εσωτερική Υπηρεσία */}
                  <tr className="border-b border-white/15 text-slate-200">
                    <td className="px-8 py-2 text-left font-medium">Εσωτερική Υπηρεσία</td>
                    <td className="px-3 py-2 text-center w-36 font-mono text-base font-black text-slate-300 border-l border-white/10 bg-slate-950/30">
                      {force.esoterikiYpiresia}
                    </td>
                  </tr>
                  {/* 2. ΚΩΛΥΟΜΕΝΟΙ */}
                  <tr className="border-b border-white/15 text-white font-bold bg-amber-500/10">
                    <td className="px-5 py-2.5 text-left text-xs font-black text-amber-200">2. ΚΩΛΥΟΜΕΝΟΙ</td>
                    <td className="px-3 py-1.5 text-center w-36 border-l border-white/10 bg-slate-950/60">
                      <input
                        type="number"
                        min="0"
                        value={force.kolyomenoi}
                        onChange={e => handleForceChange('kolyomenoi', parseInt(e.target.value, 10))}
                        className="w-full text-center font-mono font-black text-base text-amber-300 bg-slate-900/80 border border-amber-400/40 focus:border-amber-400 rounded-lg py-1 focus:outline-hidden"
                      />
                    </td>
                  </tr>
                  {/* 3. ΥΠΑΡΧΟΥΣΑ */}
                  <tr className="text-white font-bold bg-emerald-500/10">
                    <td className="px-5 py-2.5 text-left text-xs font-black text-emerald-200">3. ΥΠΑΡΧΟΥΣΑ</td>
                    <td className="px-3 py-1.5 text-center w-36 border-l border-white/10 bg-slate-950/60">
                      <input
                        type="number"
                        min="0"
                        value={force.yparxousa}
                        onChange={e => handleForceChange('yparxousa', parseInt(e.target.value, 10))}
                        className="w-full text-center font-mono font-black text-base text-emerald-300 bg-slate-900/80 border border-emerald-400/40 focus:border-emerald-400 rounded-lg py-1 focus:outline-hidden"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          {/* Quick Explanation */}
          <div className="text-[11px] text-slate-400 space-y-1">
            <p>• <strong>1. ΠΑΡΟΥΣΑ</strong> = 3. Υπάρχουσα ({force.yparxousa}) - 2. Κωλυόμενοι ({force.kolyomenoi}) = <span className="text-blue-300 font-bold font-mono">{force.parousa}</span></p>
            <p>• <strong>Εσωτερική Υπηρεσία</strong> = 1. Παρούσα ({force.parousa}) - (Σε τομείς [{force.seTomeis}] + Ακίνητοι [{force.akinhtoi}]) = <span className="text-slate-200 font-bold font-mono">{force.esoterikiYpiresia}</span></p>
          </div>

          <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-xs text-blue-200 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
            <span>
              Η υπάρχουσα δύναμη ({force.yparxousa}) μεταφέρεται αυτόματα ως αρχική δύναμη στις επόμενες ημέρες/βάρδιες, με δυνατότητα ελεύθερης τροποποίησης όποτε επιθυμείτε.
            </span>
          </div>
        </div>
      </div>

      {/* Officers / Signatories Card */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        <div className="bg-slate-900/80 backdrop-blur-md text-white px-5 py-3.5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-bold tracking-wide text-white">
              ΥΠΟΓΡΑΦΟΝΤΕΣ ΑΞΙΩΜΑΤΙΚΟΙ & ΠΟΛΗ
            </h2>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Γραμματέας */}
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md space-y-3">
              <span className="text-xs font-bold text-blue-300 uppercase tracking-wide flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-blue-400" />
                  Ο/Η Γραμματέας
                </span>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <FileSignature className="w-3.5 h-3.5" />
                  Μόνιμη Υπογραφή
                </span>
              </span>
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Ονοματεπώνυμο:</label>
                  <input
                    type="text"
                    value={officers.grammateasName || 'ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ'}
                    onChange={e => handleOfficerChange('grammateasName', e.target.value.toUpperCase())}
                    placeholder="ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ"
                    className="w-full px-3 py-1.5 bg-slate-900/70 border border-white/15 rounded-lg font-semibold text-white focus:border-blue-400 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Βαθμός:</label>
                  <input
                    type="text"
                    value={officers.grammateasRank || 'ΑΡΧΙΦΥΛΑΚΑΣ'}
                    onChange={e => handleOfficerChange('grammateasRank', e.target.value.toUpperCase())}
                    placeholder="ΑΡΧΙΦΥΛΑΚΑΣ"
                    className="w-full px-3 py-1.5 bg-slate-900/70 border border-white/15 rounded-lg font-semibold text-white focus:border-blue-400 focus:outline-hidden"
                  />
                </div>
                {/* Visual signature preview */}
                <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between bg-white rounded-xl p-2">
                  <span className="text-[10px] font-bold text-slate-700 uppercase">Προεπισκόπηση:</span>
                  <SecretarySignatureSVG className="w-28 h-10 stroke-black" />
                </div>
              </div>
            </div>
            {/* Προϊστάμενος */}
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md space-y-3">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wide flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  Ο/Η Προϊστάμενος
                </span>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <FileSignature className="w-3.5 h-3.5" />
                  Μόνιμη Υπογραφή
                </span>
              </span>
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Ονοματεπώνυμο:</label>
                  <input
                    type="text"
                    value={officers.proistamenosName || 'ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ'}
                    onChange={e => handleOfficerChange('proistamenosName', e.target.value.toUpperCase())}
                    placeholder="ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ"
                    className="w-full px-3 py-1.5 bg-slate-900/70 border border-white/15 rounded-lg font-semibold text-white focus:border-amber-400 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Βαθμός:</label>
                  <input
                    type="text"
                    value={officers.proistamenosRank || 'Υ/Β'}
                    onChange={e => handleOfficerChange('proistamenosRank', e.target.value.toUpperCase())}
                    placeholder="Υ/Β"
                    className="w-full px-3 py-1.5 bg-slate-900/70 border border-white/15 rounded-lg font-semibold text-white focus:border-amber-400 focus:outline-hidden"
                  />
                </div>
                {/* Visual signature preview */}
                <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between bg-white rounded-xl p-2">
                  <span className="text-[10px] font-bold text-slate-700 uppercase">Προεπισκόπηση:</span>
                  <SupervisorSignatureSVG className="w-28 h-10 stroke-black" />
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <MapPin className="w-4 h-4 text-blue-400" />
              <span>Πόλη:</span>
              <input
                type="text"
                value={officers.city}
                onChange={e => handleOfficerChange('city', e.target.value.toUpperCase())}
                className="w-28 px-2 py-1 border border-white/15 rounded-lg bg-slate-900/70 font-semibold text-white text-xs focus:border-blue-400 focus:outline-hidden"
              />
            </div>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600/80 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-blue-900/40 border border-blue-400/30 backdrop-blur-md cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {savedSuccess ? 'Αποθηκεύτηκε!' : 'Αποθήκευση Στοιχείων'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
