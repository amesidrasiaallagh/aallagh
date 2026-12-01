import React from 'react';
import { createPortal } from 'react-dom';
import { useShift } from '../../context/ShiftContext';
import { FlashAlert } from '../../types';
import {
  Flame,
  Radio,
  X,
  CheckCircle2,
  Clock,
  Car,
  ShieldAlert,
  Megaphone,
  MapPin,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { normalizeStationCode, isStationEqual } from '../../utils/textUtils';

interface PatrolFlashAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedAlert?: FlashAlert | null;
}

export const PatrolFlashAlertModal: React.FC<PatrolFlashAlertModalProps> = ({
  isOpen,
  onClose,
  selectedAlert,
}) => {
  const {
    activeStationCode,
    activeFlashAlertsForPatrol,
    flashAlerts,
    acknowledgeFlashAlert,
    soundEnabled,
    setSoundEnabled,
  } = useShift();

  if (!isOpen) return null;

  const normStation = normalizeStationCode(activeStationCode);

  const displayList = selectedAlert
    ? [selectedAlert]
    : activeFlashAlertsForPatrol.length > 0
    ? activeFlashAlertsForPatrol
    : flashAlerts.slice(0, 10);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border-2 border-red-500/40 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-red-950/90 via-slate-900 to-red-950/90 border-b border-red-500/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600/30 border border-red-400/50 flex items-center justify-center text-red-300">
              <Flame className="w-5 h-5 animate-pulse text-red-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider font-sans">
                Επείγοντα Σήματα Πληρώματος
              </h3>
              <p className="text-xs text-red-300 font-medium">
                Σταθμός: <strong className="font-mono text-amber-300">{normStation}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-xl bg-black/40 hover:bg-black/70 border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
              title={soundEnabled ? 'Σίγαση ήχου' : 'Ενεργοποίηση ήχου'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {displayList.length === 0 ? (
            <div className="text-center py-12 space-y-2 text-slate-400">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <p className="text-sm font-bold text-slate-200">Δεν υπάρχουν σήματα για τον σταθμό σας</p>
            </div>
          ) : (
            displayList.map((alert) => {
              const isAcknowledged = (alert.acknowledgedBy || []).some((c) =>
                isStationEqual(c, normStation)
              );

              return (
                <div
                  key={alert.id}
                  className={`p-4 sm:p-5 rounded-3xl border-2 space-y-3 transition backdrop-blur-md ${
                    alert.priority === 'CRITICAL'
                      ? 'bg-red-950/40 border-red-500/60 shadow-lg shadow-red-950/50'
                      : alert.priority === 'HIGH'
                      ? 'bg-amber-950/40 border-amber-500/60 shadow-lg shadow-amber-950/50'
                      : 'bg-blue-950/40 border-blue-500/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase font-mono ${
                          alert.priority === 'CRITICAL'
                            ? 'bg-red-600 text-white'
                            : alert.priority === 'HIGH'
                            ? 'bg-amber-500 text-slate-950 font-black'
                            : 'bg-blue-600 text-white'
                        }`}
                      >
                        {alert.priority === 'CRITICAL' ? 'ΚΡΙΣΙΜΟ' : alert.priority === 'HIGH' ? 'ΥΨΗΛΟ' : 'ΕΝΗΜΕΡΩΣΗ'}
                      </span>
                      <span className="text-xs font-mono font-bold text-white bg-black/40 px-2 py-0.5 rounded-md">
                        {alert.time}
                      </span>
                      <span className="text-xs font-bold text-slate-300 bg-white/10 px-2 py-0.5 rounded-md">
                        Προς: {alert.targetLabel}
                      </span>
                    </div>

                    {isAcknowledged && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Επιβεβαιώθηκε από το πλήρωμά σας</span>
                      </span>
                    )}
                  </div>

                  <h4 className="text-base sm:text-lg font-black text-white uppercase tracking-wide">
                    {alert.title}
                  </h4>

                  <p className="text-sm text-slate-100 leading-relaxed font-sans">
                    {alert.message}
                  </p>

                  {/* Specialized details if present */}
                  {alert.details && (alert.details.plate || alert.details.location || alert.details.personDescription) && (
                    <div className="p-3 bg-black/40 rounded-2xl border border-white/10 space-y-1.5 text-xs">
                      {alert.details.plate && (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-bold">ΠΙΝΑΚΙΔΑ ΟΧΗΜΑΤΟΣ:</span>
                          <span className="font-mono font-black text-amber-300 text-sm bg-black/60 px-2 py-0.5 rounded border border-amber-400/40">
                            {alert.details.plate}
                          </span>
                        </div>
                      )}
                      {alert.details.vehicleModel && (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-bold">ΜΟΝΤΕΛΟ / ΧΡΩΜΑ:</span>
                          <span className="text-white font-medium">
                            {alert.details.vehicleModel} {alert.details.vehicleColor ? `(${alert.details.vehicleColor})` : ''}
                          </span>
                        </div>
                      )}
                      {alert.details.location && (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-bold">ΤΟΠΟΘΕΣΙΑ / ΚΑΤΕΥΘΥΝΣΗ:</span>
                          <span className="text-white font-medium">
                            {alert.details.location} {alert.details.escapeDirection ? `-> ${alert.details.escapeDirection}` : ''}
                          </span>
                        </div>
                      )}
                      {alert.details.personDescription && (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-bold">ΠΕΡΙΓΡΑΦΗ ΔΡΑΣΤΩΝ:</span>
                          <span className="text-white font-medium">{alert.details.personDescription}</span>
                        </div>
                      )}
                      {alert.details.armedInfo && (
                        <div className="flex items-center gap-2">
                          <span className="text-red-400 font-bold">ΟΠΛΙΣΜΟΣ:</span>
                          <span className="text-red-200 font-bold">{alert.details.armedInfo}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Acknowledge Button */}
                  <div className="pt-2 flex items-center justify-end">
                    {isAcknowledged ? (
                      <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Έχει επιβεβαιωθεί η λήψη</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => acknowledgeFlashAlert(alert.id, normStation)}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider transition shadow-lg shadow-emerald-950/50 cursor-pointer hover:scale-102 active:scale-95"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Επιβεβαιωση Ληψης Σηματος ({normStation})</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/90 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-400 font-medium">
            Άμεση Δράση &bull; Πύλη Πληρωμάτων Περιπολικών
          </span>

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
