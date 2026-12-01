import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { SupplementaryData } from '../../types';
import { Activity, Save, Store, Bus, AlertCircle } from 'lucide-react';

export const SupplementaryStats: React.FC = () => {
  const { shift, updateSupplementary } = useShift();
  const [data, setData] = useState<SupplementaryData>({ ...shift.supplementary });
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (field: keyof SupplementaryData, val: number) => {
    const safeVal = isNaN(val) ? 0 : Math.max(0, val);
    setData(prev => ({ ...prev, [field]: safeVal }));
  };

  const handleSave = async () => {
    await updateSupplementary(data);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        <div className="bg-slate-900/80 backdrop-blur-md text-white px-5 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
              <Activity className="w-4 h-4 text-blue-400" />
            </div>
            <h2 className="text-sm font-bold tracking-wide text-white">
              ΣΥΜΠΛΗΡΩΜΑΤΙΚΑ ΣΤΑΤΙΣΤΙΚΑ ΣΤΟΙΧΕΙΑ
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            Καταγραφή ειδικών δράσεων βάρδιας
          </span>
        </div>
        <div className="p-5 space-y-6 text-xs">
          {/* Section: Πορτοφολάδες */}
          <div className="border border-white/10 rounded-2xl p-4 bg-slate-950/40 backdrop-blur-md space-y-3">
            <h3 className="font-bold text-white uppercase tracking-wider border-b border-white/10 pb-2.5">
              ΣΥΛΛΗΨΕΙΣ ΠΟΡΤΟΦΟΛΑΔΩΝ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center justify-between bg-white/5 p-3.5 rounded-xl border border-white/10">
                <span className="font-medium text-slate-200">Ημεδαποί:</span>
                <input
                  type="number"
                  min="0"
                  value={data.portofoladesImedapoi}
                  onChange={e => handleChange('portofoladesImedapoi', parseInt(e.target.value, 10))}
                  className="w-20 text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                />
              </div>
              <div className="flex items-center justify-between bg-white/5 p-3.5 rounded-xl border border-white/10">
                <span className="font-medium text-slate-200">Αλλοδαποί:</span>
                <input
                  type="number"
                  min="0"
                  value={data.portofoladesAllodapoi}
                  onChange={e => handleChange('portofoladesAllodapoi', parseInt(e.target.value, 10))}
                  className="w-20 text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section: Καταστήματα / Διατάραξη */}
          <div className="border border-white/10 rounded-2xl p-4 bg-slate-950/40 backdrop-blur-md space-y-3">
            <h3 className="font-bold text-white uppercase tracking-wider border-b border-white/10 pb-2.5 flex items-center gap-2">
              <Store className="w-4 h-4 text-blue-400" />
              ΕΛΕΓΧΟΙ ΚΑΤΑΣΤΗΜΑΤΩΝ & ΚΟΙΝΗ ΗΣΥΧΙΑ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 space-y-1.5">
                <span className="font-medium text-slate-300 block">Έλεγχοι Καταστημάτων (Γενικά):</span>
                <input
                  type="number"
                  min="0"
                  value={data.elegxoiKatastimatonGenika}
                  onChange={e => handleChange('elegxoiKatastimatonGenika', parseInt(e.target.value, 10))}
                  className="w-full text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                />
              </div>
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 space-y-1.5">
                <span className="font-medium text-slate-300 block">Έλεγχοι για Διατάραξη:</span>
                <input
                  type="number"
                  min="0"
                  value={data.elegxoiGiaDiataraxi}
                  onChange={e => handleChange('elegxoiGiaDiataraxi', parseInt(e.target.value, 10))}
                  className="w-full text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                />
              </div>
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 space-y-1.5">
                <span className="font-medium text-slate-300 block">Βεβαιωθείσες Παραβάσεις Διατάραξης:</span>
                <input
                  type="number"
                  min="0"
                  value={data.vevaiotheisesParavaseisDiataraxi}
                  onChange={e => handleChange('vevaiotheisesParavaseisDiataraxi', parseInt(e.target.value, 10))}
                  className="w-full text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                />
              </div>
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 space-y-1.5">
                <span className="font-medium text-slate-300 block">Μηνύσεις Διατάραξης:</span>
                <input
                  type="number"
                  min="0"
                  value={data.minyseisDiataraxi}
                  onChange={e => handleChange('minyseisDiataraxi', parseInt(e.target.value, 10))}
                  className="w-full text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                />
              </div>
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 space-y-1.5">
                <span className="font-medium text-slate-300 block">Αυτόφωρα Διατάραξης:</span>
                <input
                  type="number"
                  min="0"
                  value={data.autoforaDiataraxi}
                  onChange={e => handleChange('autoforaDiataraxi', parseInt(e.target.value, 10))}
                  className="w-full text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                />
              </div>
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 space-y-1.5">
                <span className="font-medium text-slate-300 block">Σφραγίσεις Καταστημάτων:</span>
                <input
                  type="number"
                  min="0"
                  value={data.sfragiseisKatastimaton}
                  onChange={e => handleChange('sfragiseisKatastimaton', parseInt(e.target.value, 10))}
                  className="w-full text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section: Ράμπες ΑΜΕΑ */}
          <div className="border border-white/10 rounded-2xl p-4 bg-slate-950/40 backdrop-blur-md space-y-3">
            <h3 className="font-bold text-white uppercase tracking-wider border-b border-white/10 pb-2.5">
              ΠΑΡΑΒΑΣΕΙΣ Κ.Ο.Κ. ΣΕ ΡΑΜΠΕΣ ΑΜΕΑ
            </h3>
            <div className="flex items-center justify-between bg-white/5 p-3.5 rounded-xl border border-white/10 max-w-md">
              <span className="font-medium text-slate-200">Παραβάσεις (Ράμπες / Διαβάσεις):</span>
              <input
                type="number"
                min="0"
                value={data.paravaseisKokRampesAMEA}
                onChange={e => handleChange('paravaseisKokRampesAMEA', parseInt(e.target.value, 10))}
                className="w-24 text-right px-2.5 py-1.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Section: Έλεγχοι Μ.Μ.Μ. & Λοιπά */}
          <div className="border border-white/10 rounded-2xl p-4 bg-slate-950/40 backdrop-blur-md space-y-3">
            <h3 className="font-bold text-white uppercase tracking-wider border-b border-white/10 pb-2.5 flex items-center gap-2">
              <Bus className="w-4 h-4 text-emerald-400" />
              ΕΛΕΓΧΟΙ ΣΕ Μ.Μ.Μ. & ΛΟΙΠΕΣ ΔΡΑΣΕΙΣ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-2.5">
                <span className="font-bold text-white block border-b border-white/10 pb-1.5 tracking-wide">
                  Μέσα Μαζικής Μεταφοράς (Μ.Μ.Μ.)
                </span>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Έλεγχοι Ατόμων:</span>
                    <input
                      type="number"
                      min="0"
                      value={data.elegxoiAtomonMMM}
                      onChange={e => handleChange('elegxoiAtomonMMM', parseInt(e.target.value, 10))}
                      className="w-16 text-right px-2 py-1 bg-slate-950/60 border border-white/15 rounded-lg font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Παραβάσεις:</span>
                    <input
                      type="number"
                      min="0"
                      value={data.paravaseisMMM}
                      onChange={e => handleChange('paravaseisMMM', parseInt(e.target.value, 10))}
                      className="w-16 text-right px-2 py-1 bg-slate-950/60 border border-white/15 rounded-lg font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-2.5">
                <span className="font-bold text-white block border-b border-white/10 pb-1.5 tracking-wide">
                  Λοιποί Έλεγχοι
                </span>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Έλεγχοι Ατόμων:</span>
                    <input
                      type="number"
                      min="0"
                      value={data.elegxoiAtomonLoipa}
                      onChange={e => handleChange('elegxoiAtomonLoipa', parseInt(e.target.value, 10))}
                      className="w-16 text-right px-2 py-1 bg-slate-950/60 border border-white/15 rounded-lg font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Παραβάσεις:</span>
                    <input
                      type="number"
                      min="0"
                      value={data.paravaseisLoipa}
                      onChange={e => handleChange('paravaseisLoipa', parseInt(e.target.value, 10))}
                      className="w-16 text-right px-2 py-1 bg-slate-950/60 border border-white/15 rounded-lg font-bold font-mono text-white focus:border-blue-400 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600/80 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-blue-900/40 border border-blue-400/30 backdrop-blur-md"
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
