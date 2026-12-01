import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useShift } from '../../context/ShiftContext';
import { matchesSearch } from '../../utils/textUtils';
import {
  Calendar,
  Clock,
  Search,
  CheckCircle2,
  Lock,
  Plus,
  Trash2,
  X,
  ChevronRight,
  Shield,
  FileSpreadsheet,
  Radio,
  Eye,
} from 'lucide-react';

interface PreviousShiftsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenNewShiftModal: () => void;
}

export const PreviousShiftsModal: React.FC<PreviousShiftsModalProps> = ({
  isOpen,
  onClose,
  onOpenNewShiftModal,
}) => {
  const { shift, shiftsList, selectShift, deleteShift, globalLiveShiftId } = useShift();
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredShifts = shiftsList.filter(s => {
    if (!searchTerm.trim()) return true;
    return (
      matchesSearch(s.date, searchTerm) ||
      matchesSearch(s.timeRange, searchTerm) ||
      matchesSearch(s.shiftName, searchTerm)
    );
  });

  const handleSelect = async (id: string, makeLive = false) => {
    await selectShift(id, makeLive);
    onClose();
  };

  const handleDelete = async (id: string) => {
    await deleteShift(id);
    setConfirmDeleteId(null);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white uppercase tracking-wider">
                Ιστορικό & Επιλογή Βαρδιών
              </h3>
              <p className="text-xs text-slate-400">
                Προβολή όλων των καταχωρημένων υπηρεσιών της Α' Αλλαγής
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Actions */}
        <div className="p-4 bg-slate-900/90 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Αναζήτηση ημερομηνίας ή ώρας..."
              className="w-full bg-slate-950 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-hidden focus:border-blue-400"
            />
          </div>
          <button
            onClick={() => {
              onClose();
              onOpenNewShiftModal();
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black transition shadow-md shadow-blue-950/50 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Νέα Βάρδια</span>
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredShifts.map(s => {
            const isSelected = s.id === shift.id;
            const isLocked = s.isLocked || s.status === 'LOCKED';

            return (
              <div
                key={s.id}
                className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-blue-950/60 border-blue-400 ring-2 ring-blue-400/40'
                    : 'bg-slate-950/60 border-white/10 hover:border-white/20'
                }`}
              >
                <div
                  onClick={() => handleSelect(s.id)}
                  className="flex-1 cursor-pointer flex items-center gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm text-white">{s.date}</span>
                      <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono font-bold text-slate-300">
                        {s.timeRange}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{s.shiftName || s.shiftType}</span>
                      {isLocked ? (
                        <span className="text-red-400 flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Κλειδωμένη
                        </span>
                      ) : (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Ενεργή
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {s.id === globalLiveShiftId ? (
                    <span className="px-2 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-xl text-xs font-black flex items-center gap-1 animate-pulse">
                      <Radio className="w-3 h-3 text-emerald-400" />
                      LIVE
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSelect(s.id, true)}
                      className="px-2.5 py-1.5 bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-400/40 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      title="Ορισμός ως Live Βάρδια"
                    >
                      <Radio className="w-3 h-3" />
                      Live
                    </button>
                  )}
                  <button
                    onClick={() => handleSelect(s.id, false)}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1"
                    title="Προβολή βάρδιας"
                  >
                    <Eye className="w-3 h-3 text-slate-300" />
                    Προβολή
                  </button>
                  {confirmDeleteId === s.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                      >
                        Ναι
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 bg-white/10 text-slate-300 rounded-lg text-xs font-bold transition cursor-pointer"
                      >
                        Όχι
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(s.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition cursor-pointer"
                      title="Διαγραφή βάρδιας"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Κλείσιμο
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
