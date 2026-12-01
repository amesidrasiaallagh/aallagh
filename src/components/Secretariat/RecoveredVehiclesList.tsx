import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { RecoveredVehicleEntry } from '../../types';
import { normalizeStationCode, getCurrentTime24, formatTo24Hour } from '../../utils/textUtils';
import { TimeInput24 } from '../Common/TimeInput24';
import { Car, Plus, Trash2, Edit2, MapPin, Search, Lock } from 'lucide-react';

export const RecoveredVehiclesList: React.FC = () => {
  const { shift, addOrUpdateVehicle, deleteVehicle } = useShift();
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<RecoveredVehicleEntry | null>(null);

  const [formData, setFormData] = useState<Partial<RecoveredVehicleEntry>>({
    time: getCurrentTime24(),
    stationCode: 'Α 1-1',
    locationAndDept: '',
    plateAndDetails: '',
    vehicleType: 'Ι.Χ.Ε.',
    recoveryMethod: 'ΚΛΑΠΕΝ',
  });

  const openCreateModal = () => {
    if (shift.isLocked) return;
    setEditingItem(null);
    setFormData({
      id: `v-${Date.now()}`,
      time: getCurrentTime24(),
      stationCode: 'Α 1-1',
      locationAndDept: '',
      plateAndDetails: '',
      vehicleType: 'Ι.Χ.Ε.',
      recoveryMethod: 'ΚΛΑΠΕΝ',
      createdAt: new Date().toISOString(),
    });
    setShowModal(true);
  };

  const openEditModal = (item: RecoveredVehicleEntry) => {
    if (shift.isLocked) return;
    setEditingItem(item);
    setFormData({ ...item, time: formatTo24Hour(item.time) });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.plateAndDetails || !formData.locationAndDept) return;

    const finalItem: RecoveredVehicleEntry = {
      id: formData.id || `v-${Date.now()}`,
      time: formatTo24Hour(formData.time),
      stationCode: normalizeStationCode(formData.stationCode || 'Α 1-1'),
      locationAndDept: formData.locationAndDept || '',
      plateAndDetails: formData.plateAndDetails || '',
      vehicleType: formData.vehicleType || 'Ι.Χ.Ε.',
      recoveryMethod: formData.recoveryMethod || 'ΚΛΑΠΕΝ',
      createdAt: formData.createdAt || new Date().toISOString(),
    };

    await addOrUpdateVehicle(finalItem);
    setShowModal(false);
  };

  const allStations = Array.from(
    new Set([
      ...shift.stations.aKentros.map(normalizeStationCode),
      ...shift.stations.bKentros.map(normalizeStationCode),
      ...shift.stations.eKentros.map(normalizeStationCode),
      ...shift.stations.akinhta.map(a => normalizeStationCode(a.code)),
    ])
  );

  const totalCars = shift.recoveredVehicles.filter(v => v.vehicleType === 'Ι.Χ.Ε.').length;
  const totalBikes = shift.recoveredVehicles.filter(v => v.vehicleType === 'Δ/Κ').length;

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shadow-md">
            <Car className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">
              ΑΝΕΥΡΕΘΕΝΤΑ / ΚΛΑΠΕΝΤΑ ΟΧΗΜΑΤΑ
            </h2>
            <p className="text-xs text-slate-300">
              Σύνολο: <span className="font-bold text-white font-mono">{shift.recoveredVehicles.length}</span> (Αυτοκίνητα: <span className="font-bold text-emerald-300 font-mono">{totalCars}</span> | Δίκυκλα: <span className="font-bold text-emerald-300 font-mono">{totalBikes}</span>)
            </p>
          </div>
        </div>

        {shift.isLocked ? (
          <div className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            <span>Κλειδωμένη</span>
          </div>
        ) : (
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600/80 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-900/40 border border-emerald-400/30 backdrop-blur-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Νέο Όχημα</span>
          </button>
        )}
      </div>

      {/* Recovered Vehicles Table */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-900/80 backdrop-blur-md text-white font-bold text-[11px] uppercase tracking-wider border-b border-white/10">
              <tr>
                <th className="py-3 px-3 border-r border-white/10 w-16 text-center">ΩΡΑ</th>
                <th className="py-3 px-3 border-r border-white/10 w-28">ΣΤΑΘΜΟΣ</th>
                <th className="py-3 px-3 border-r border-white/10">ΤΟΠΟΘΕΣΙΑ & ΤΜΗΜΑ</th>
                <th className="py-3 px-3 border-r border-white/10">ΠΙΝΑΚΙΔΑ & ΣΤΟΙΧΕΙΑ</th>
                <th className="py-3 px-3 border-r border-white/10 w-36 text-center">ΤΥΠΟΣ</th>
                <th className="py-3 px-3 border-r border-white/10">ΚΑΤΑΣΤΑΣΗ</th>
                <th className="py-3 px-3 w-20 text-right">ΕΝΕΡΓΕΙΕΣ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {shift.recoveredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Δεν έχουν καταχωρηθεί οχήματα στη βάρδια
                  </td>
                </tr>
              ) : (
                shift.recoveredVehicles.map(v => (
                  <tr key={v.id} className="hover:bg-white/5 transition">
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-300">
                      {v.time}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-400">
                      {v.stationCode}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-200">
                      {v.locationAndDept}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-300">
                      {v.plateAndDetails}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                        v.vehicleType === 'Δ/Κ'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                          : 'bg-blue-500/20 text-blue-300 border-blue-400/30'
                      }`}>
                        {v.vehicleType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-300">
                      {v.recoveryMethod}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {shift.isLocked ? (
                        <span className="text-[10px] text-slate-500 font-mono italic px-2">Κλειδωμένο</span>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(v)}
                            className="p-1.5 text-slate-400 hover:text-blue-400 rounded-lg hover:bg-white/5 transition cursor-pointer"
                            title="Επεξεργασία"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteVehicle(v.id)}
                            className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-white/5 transition cursor-pointer"
                            title="Διαγραφή"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-900/90 backdrop-blur-2xl rounded-3xl max-w-lg w-full shadow-2xl border border-white/15 overflow-hidden">
            <div className="bg-slate-950/80 text-white px-5 py-4 flex items-center justify-between border-b border-white/10">
              <h3 className="font-bold text-sm flex items-center gap-2 text-white">
                <Car className="w-4 h-4 text-emerald-400" />
                {editingItem ? 'Επεξεργασία Οχήματος' : 'Καταχώρηση Οχήματος'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 font-bold transition">
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TimeInput24
                  value={formData.time || ''}
                  onChange={t => setFormData({ ...formData, time: t })}
                  themeColor="emerald"
                  label="Ώρα:"
                />
                <div>
                  <label className="block text-slate-300 font-semibold mb-1 text-xs sm:text-sm">Σταθμός:</label>
                  <select
                    value={formData.stationCode}
                    onChange={e => setFormData({ ...formData, stationCode: e.target.value })}
                    className="w-full min-h-[46px] px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl font-bold text-white focus:border-emerald-400 focus:outline-hidden"
                  >
                    {allStations.map(c => (
                      <option key={c} value={c} className="bg-slate-900 text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Οδός - Αρμόδιο Τμήμα:</label>
                <input
                  type="text"
                  placeholder="π.χ. ΑΧΑΡΝΩΝ 100 - Τ.Δ.Ε.Ε. ΑΓΙΟΥ ΠΑΝΤΕΛΕΗΜΟΝΑ"
                  value={formData.locationAndDept}
                  onChange={e => setFormData({ ...formData, locationAndDept: e.target.value.toUpperCase() })}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/15 rounded-xl font-semibold text-white focus:border-emerald-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Στοιχεία Κυκλοφορίας (Πινακίδα):</label>
                <input
                  type="text"
                  placeholder="π.χ. ΥΖΟ 1234"
                  value={formData.plateAndDetails}
                  onChange={e => setFormData({ ...formData, plateAndDetails: e.target.value.toUpperCase() })}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/15 rounded-xl font-bold text-emerald-300 focus:border-emerald-400 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Τύπος Οχήματος:</label>
                  <select
                    value={formData.vehicleType}
                    onChange={e => setFormData({ ...formData, vehicleType: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl font-semibold text-white focus:border-emerald-400 focus:outline-hidden"
                  >
                    <option value="ΑΥΤΟΚΙΝΗΤΟ - Ι.Χ.Φ." className="bg-slate-900 text-white">ΑΥΤΟΚΙΝΗΤΟ - Ι.Χ.Φ.</option>
                    <option value="ΔΙΚΥΚΛΟ" className="bg-slate-900 text-white">ΔΙΚΥΚΛΟ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Τρόπος Ανεύρεσης:</label>
                  <select
                    value={formData.recoveryMethod}
                    onChange={e => setFormData({ ...formData, recoveryMethod: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950/60 border border-white/15 rounded-xl font-semibold text-white focus:border-emerald-400 focus:outline-hidden"
                  >
                    <option value="ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ" className="bg-slate-900 text-white">ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ</option>
                    <option value="ΣΗΜΑ Κ.Α.Δ." className="bg-slate-900 text-white">ΣΗΜΑ Κ.Α.Δ.</option>
                    <option value="ΚΑΤΑΔΙΩΞΗ" className="bg-slate-900 text-white">ΚΑΤΑΔΙΩΞΗ</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl font-semibold border border-white/10 transition"
                >
                  Ακύρωση
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600/80 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/40 border border-emerald-400/30 backdrop-blur-md transition"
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
