import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { FlashAlert, FlashAlertPriority } from '../../types';
import {
  AlertTriangle,
  Radio,
  Bell,
  Volume2,
  VolumeX,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Car,
  ShieldAlert,
  Megaphone,
} from 'lucide-react';
import { isStationEqual, normalizeStationCode } from '../../utils/textUtils';

interface FlashAlertBannerProps {
  onOpenAlertDetails?: (alert: FlashAlert) => void;
  onOpenManager?: () => void;
}

export const FlashAlertBanner: React.FC<FlashAlertBannerProps> = ({
  onOpenAlertDetails,
  onOpenManager,
}) => {
  const {
    activeRole,
    activeStationCode,
    unresolvedFlashAlerts,
    activeFlashAlertsForPatrol,
    acknowledgeFlashAlert,
    soundEnabled,
    setSoundEnabled,
  } = useShift();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDismissedLocally, setIsDismissedLocally] = useState<Record<string, boolean>>({});

  // Choose relevant alerts depending on role
  const relevantAlerts = (
    activeRole === 'PATROL' ? activeFlashAlertsForPatrol : unresolvedFlashAlerts
  ).filter((a) => !isDismissedLocally[a.id]);

  if (relevantAlerts.length === 0) return null;

  // Clamp current index
  const safeIndex = Math.min(currentIndex, relevantAlerts.length - 1);
  const currentAlert = relevantAlerts[safeIndex] || relevantAlerts[0];

  if (!currentAlert) return null;

  const normStation = normalizeStationCode(activeStationCode);
  const isAcknowledgedByMe = (currentAlert.acknowledgedBy || []).some((code) =>
    isStationEqual(code, normStation)
  );

  const getPriorityStyle = (priority: FlashAlertPriority) => {
    switch (priority) {
      case 'CRITICAL':
        return {
          wrapper: 'bg-red-950/90 border-red-500/70 shadow-red-950/80',
          badge: 'bg-red-600 text-white border-red-400',
          indicator: 'bg-red-500 animate-ping',
          text: 'text-red-100',
          accent: 'text-red-400',
          btnAcknowledge: 'bg-red-600 hover:bg-red-500 text-white border-red-400',
          label: 'ΚΡΙΣΙΜΟ ΣΗΜΑ',
        };
      case 'HIGH':
        return {
          wrapper: 'bg-amber-950/90 border-amber-500/70 shadow-amber-950/80',
          badge: 'bg-amber-600 text-slate-950 border-amber-400 font-black',
          indicator: 'bg-amber-400 animate-pulse',
          text: 'text-amber-100',
          accent: 'text-amber-300',
          btnAcknowledge: 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 font-black',
          label: 'ΥΨΗΛΗ ΠΡΟΤΕΡΑΙΟΤΗΤΑ',
        };
      case 'INFO':
      default:
        return {
          wrapper: 'bg-blue-950/90 border-blue-500/60 shadow-blue-950/70',
          badge: 'bg-blue-600 text-white border-blue-400',
          indicator: 'bg-blue-400 animate-pulse',
          text: 'text-blue-100',
          accent: 'text-blue-300',
          btnAcknowledge: 'bg-blue-600 hover:bg-blue-500 text-white border-blue-400',
          label: 'ΕΠΙΧΕΙΡΗΣΙΑΚΟ ΣΗΜΑ',
        };
    }
  };

  const style = getPriorityStyle(currentAlert.priority);

  const handleAcknowledge = (e: React.MouseEvent) => {
    e.stopPropagation();
    acknowledgeFlashAlert(currentAlert.id, normStation);
  };

  const handleDismissCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDismissedLocally((prev) => ({ ...prev, [currentAlert.id]: true }));
  };

  return (
    <div className="w-full my-3 px-2 sm:px-0">
      <div
        className={`relative overflow-hidden rounded-2xl border-2 backdrop-blur-xl p-3 sm:p-4 shadow-xl transition-all duration-300 ${style.wrapper}`}
      >
        {/* Glowing Top Beacon Line */}
        <div
          className={`absolute top-0 left-0 right-0 h-1 ${
            currentAlert.priority === 'CRITICAL'
              ? 'bg-gradient-to-r from-red-600 via-white to-red-600 animate-pulse'
              : currentAlert.priority === 'HIGH'
              ? 'bg-gradient-to-r from-amber-500 via-amber-200 to-amber-500'
              : 'bg-gradient-to-r from-blue-500 via-sky-300 to-blue-500'
          }`}
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left: Priority Badge, Icon, Title, and Message Body */}
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {/* Visual Icon Box */}
            <div className="relative mt-0.5 shrink-0">
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border ${
                  currentAlert.priority === 'CRITICAL'
                    ? 'bg-red-600/30 border-red-400 text-red-300'
                    : currentAlert.priority === 'HIGH'
                    ? 'bg-amber-500/30 border-amber-400 text-amber-300'
                    : 'bg-blue-600/30 border-blue-400 text-blue-300'
                }`}
              >
                {currentAlert.category === 'WANTED_VEHICLE' ? (
                  <Car className="w-5 h-5 animate-bounce" />
                ) : currentAlert.category === 'WANTED_PERSON' ? (
                  <ShieldAlert className="w-5 h-5 animate-pulse" />
                ) : (
                  <Megaphone className="w-5 h-5" />
                )}
              </div>
              <span
                className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${style.indicator}`}
              />
            </div>

            {/* Alert Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[10px] sm:text-[11px] font-black tracking-wider uppercase border font-mono ${style.badge}`}
                >
                  {style.label}
                </span>

                <span className="text-[11px] font-mono text-slate-300 bg-black/40 px-2 py-0.5 rounded-md border border-white/10">
                  {currentAlert.time}
                </span>

                <span className="text-[11px] text-slate-300 font-bold bg-white/10 px-2 py-0.5 rounded-md">
                  Προς: {currentAlert.targetLabel || (currentAlert.scope === 'ALL' ? 'Όλα τα Περιπολικά' : `Κέντρο ${currentAlert.scope}`)}
                </span>

                {relevantAlerts.length > 1 && (
                  <span className="text-[10px] text-slate-400 font-mono">
                    ({safeIndex + 1} από {relevantAlerts.length})
                  </span>
                )}
              </div>

              <h4 className="text-sm sm:text-base font-black text-white tracking-wide uppercase truncate drop-shadow-sm">
                {currentAlert.title}
              </h4>

              <p className={`text-xs sm:text-sm mt-0.5 leading-snug line-clamp-2 ${style.text}`}>
                {currentAlert.message}
              </p>

              {/* Extra details chips (e.g. Plate number, model, location) */}
              {currentAlert.details && (currentAlert.details.plate || currentAlert.details.location) && (
                <div className="flex items-center gap-2 flex-wrap mt-1.5 text-[11px]">
                  {currentAlert.details.plate && (
                    <span className="font-mono font-black bg-black/60 text-amber-300 border border-amber-400/50 px-2 py-0.5 rounded-md">
                      ΠΙΝΑΚΙΔΑ: {currentAlert.details.plate}
                    </span>
                  )}
                  {currentAlert.details.location && (
                    <span className="font-medium text-slate-200 bg-black/40 px-2 py-0.5 rounded-md">
                      📍 {currentAlert.details.location}
                    </span>
                  )}
                  {currentAlert.details.escapeDirection && (
                    <span className="font-medium text-slate-300 bg-black/40 px-2 py-0.5 rounded-md">
                      ➡️ Κατεύθυνση: {currentAlert.details.escapeDirection}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Actions (Acknowledge / Navigation / Details / Audio Toggle) */}
          <div className="flex items-center justify-between md:justify-end gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-white/10 shrink-0">
            {/* Multiple Alerts Navigation */}
            {relevantAlerts.length > 1 && (
              <div className="flex items-center gap-1 mr-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : relevantAlerts.length - 1));
                  }}
                  className="w-7 h-7 rounded-lg bg-black/40 hover:bg-black/70 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
                  title="Προηγούμενο σήμα"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex((prev) => (prev < relevantAlerts.length - 1 ? prev + 1 : 0));
                  }}
                  className="w-7 h-7 rounded-lg bg-black/40 hover:bg-black/70 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
                  title="Επόμενο σήμα"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSoundEnabled(!soundEnabled);
              }}
              className="p-2 rounded-xl bg-black/40 hover:bg-black/70 border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
              title={soundEnabled ? 'Σίγαση ήχου σημάτων' : 'Ενεργοποίηση ήχου σημάτων'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {/* View Details Button */}
            {onOpenAlertDetails && (
              <button
                type="button"
                onClick={() => onOpenAlertDetails(currentAlert)}
                className="px-3 py-1.5 rounded-xl bg-black/50 hover:bg-black/80 border border-white/20 text-slate-200 hover:text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Λεπτομέρειες</span>
              </button>
            )}

            {/* Secretariat Manager Shortcut */}
            {activeRole === 'SECRETARIAT' && onOpenManager && (
              <button
                type="button"
                onClick={onOpenManager}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-md"
              >
                <span>Διαχείριση ({unresolvedFlashAlerts.length})</span>
              </button>
            )}

            {/* Patrol Acknowledge Button (Επιβεβαίωση Λήψης) */}
            {activeRole === 'PATROL' && (
              isAcknowledgedByMe ? (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/30 border border-emerald-400/50 text-emerald-300 text-xs font-black">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Επιβεβαιώθηκε ({normStation})</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAcknowledge}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border shadow-lg cursor-pointer hover:scale-102 active:scale-95 transition ${style.btnAcknowledge}`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Επιβεβαίωση Λήψης</span>
                </button>
              )
            )}

            {/* Local Dismiss X */}
            <button
              type="button"
              onClick={handleDismissCard}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              title="Απόκρυψη από την οθόνη μου"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
