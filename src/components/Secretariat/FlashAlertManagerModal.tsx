import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useShift } from '../../context/ShiftContext';
import { FlashAlert, FlashAlertPriority, FlashAlertCategory, FlashAlertScope } from '../../types';
import {
  Radio,
  Send,
  AlertTriangle,
  Car,
  ShieldAlert,
  Megaphone,
  CheckCircle2,
  Trash2,
  Clock,
  MapPin,
  X,
  Volume2,
  VolumeX,
  Sparkles,
  Users,
  Search,
  Check,
  Plus,
  RefreshCw,
  PhoneCall,
  Flame,
} from 'lucide-react';
import { getCurrentTime24, normalizeStationCode } from '../../utils/textUtils';

interface FlashAlertManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FlashAlertManagerModal: React.FC<FlashAlertManagerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    shift,
    flashAlerts,
    unresolvedFlashAlerts,
    sendFlashAlert,
    resolveFlashAlert,
    deleteFlashAlert,
    soundEnabled,
    setSoundEnabled,
  } = useShift();

  const [activeTab, setActiveTab] = useState<'BROADCAST' | 'ACTIVE_LIST' | 'HISTORY'>('BROADCAST');

  // Form State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<FlashAlertPriority>('CRITICAL');
  const [category, setCategory] = useState<FlashAlertCategory>('WANTED_VEHICLE');
  const [scope, setScope] = useState<FlashAlertScope>('ALL');
  const [specificStation, setSpecificStation] = useState('');
  const [plate, setPlate] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');
  const [location, setLocation] = useState('');
  const [escapeDirection, setEscapeDirection] = useState('');
  const [personDescription, setPersonDescription] = useState('');
  const [armedInfo, setArmedInfo] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [historySearch, setHistorySearch] = useState('');

  if (!isOpen) return null;

  // Available station options
  const allStations = Array.from(
    new Set([
      ...(shift.stations?.aKentros || []).map(normalizeStationCode),
      ...(shift.stations?.bKentros || []).map(normalizeStationCode),
      ...(shift.stations?.eKentros || []).map(normalizeStationCode),
      ...(shift.stations?.akinhta?.map((a) => normalizeStationCode(a.code)) || []),
    ])
  ).filter(Boolean);

  // Quick Template Handlers
  const applyTemplate = (type: 'VEHICLE' | 'ROBBERY' | 'DIRECTIVE' | 'BLOCKADE' | 'RECALL' | 'CUSTOM') => {
    switch (type) {
      case 'VEHICLE':
        setTitle('ΑΝΑΖΗΤΗΣΗ ΚΛΑΠΕΝΤΟΣ / ΚΑΤΑΖΗΤΟΥΜΕΝΟΥ ΟΧΗΜΑΤΟΣ');
        setCategory('WANTED_VEHICLE');
        setPriority('CRITICAL');
        setMessage('Αναζητείται όχημα κατόπιν σήματος Κ.Α.Δ. Εάν εντοπιστεί, άμεση αναφορά στο Κέντρο και λήψη μέτρων αυτοπροστασίας.');
        setPlate('ΥΖ-');
        setVehicleModel('MOTO YAMAHA TDM');
        setVehicleColor('ΜΑΥΡΟ');
        setLocation('ΠΕΡΙΟΧΗ ΚΕΝΤΡΟΥ ΑΘΗΝΩΝ');
        setEscapeDirection('ΠΡΟΣ ΟΜΟΝΟΙΑ');
        break;
      case 'ROBBERY':
        setTitle('ΕΝΟΠΛΗ ΛΗΣΤΕΙΑ - ΑΝΑΖΗΤΗΣΗ ΕΠΙΚΙΝΔΥΝΩΝ ΔΡΑΣΤΩΝ');
        setCategory('WANTED_PERSON');
        setPriority('CRITICAL');
        setMessage('Πραγματοποιήθηκε ένοπλη ληστεία. Δράστες 2 άτομα, οπλοφορούν. Αυξημένη επαγρύπνηση όλων των πληρωμάτων και έλεγχοι ύποπτων ατόμων/οχημάτων.');
        setArmedInfo('ΠΙΣΤΟΛΙ / ΜΑΧΑΙΡΙ');
        setPersonDescription('2 ΑΝΔΡΕΣ, ΜΑΥΡΑ ΡΟΥΧΑ, ΚΡΑΝΗ');
        setLocation('Λ. ΑΛΕΞΑΝΔΡΑΣ & ΠΑΤΗΣΙΩΝ');
        setEscapeDirection('ΠΡΟΣ ΚΥΨΕΛΗ');
        break;
      case 'DIRECTIVE':
        setTitle('ΕΚΤΑΚΤΗ ΕΠΙΧΕΙΡΗΣΙΑΚΗ ΟΔΗΓΙΑ ΚΕΝΤΡΟΥ');
        setCategory('DIRECTIVE');
        setPriority('HIGH');
        setMessage('Όλοι οι σταθμοί να εντείνουν τους ελέγχους σε ύποπτα σημεία και να αναφέρουν άμεσα στο Κέντρο.');
        break;
      case 'BLOCKADE':
        setTitle('ΕΠΙΧΕΙΡΗΣΙΑΚΟΣ ΑΠΟΚΛΕΙΣΜΟΣ - ΣΗΜΕΙΟ ΕΛΕΓΧΟΥ');
        setCategory('INCIDENT');
        setPriority('HIGH');
        setMessage('Δημιουργία σημείου ελέγχου και αποκλεισμού οδικών αξόνων. Εφαρμογή σχεδίου ανάσχεσης.');
        setLocation('ΚΟΜΒΟΣ ΚΗΦΙΣΙΑΣ / ΚΑΤΕΧΑΚΗ');
        break;
      case 'RECALL':
        setTitle('ΣΗΜΑ ΑΜΕΣΗΣ ΕΠΙΚΟΙΝΩΝΙΑΣ ΜΕ ΚΕΝΤΡΟ');
        setCategory('CALLOUT');
        setPriority('CRITICAL');
        setMessage('Όλα τα περιπολικά να επικοινωνήσουν άμεσα με το οικείο Κέντρο (Α / Β / Ε) μέσω ασυρμάτου.');
        break;
      case 'CUSTOM':
      default:
        setTitle('');
        setMessage('');
        setPriority('HIGH');
        setCategory('GENERAL');
        setPlate('');
        setVehicleModel('');
        setVehicleColor('');
        setLocation('');
        setEscapeDirection('');
        setPersonDescription('');
        setArmedInfo('');
        break;
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setIsSending(true);

    const targetScope = scope === 'SPECIFIC' ? specificStation : scope;
    const targetLabel = (() => {
      if (targetScope === 'ALL') return 'Όλα τα Περιπολικά';
      if (targetScope === 'A') return "Α' Κέντρο";
      if (targetScope === 'B') return "Β' Κέντρο";
      if (targetScope === 'E') return "Ε' Κέντρο";
      if (targetScope === 'AKINHTA') return 'Ακίνητοι Στόχοι';
      return `Σταθμός ${targetScope}`;
    })();

    let fullMessage = message.trim();
    if (category === 'WANTED_VEHICLE' && plate) {
      fullMessage = `[ΠΙΝΑΚΙΔΑ: ${plate.toUpperCase()}${vehicleModel ? ` - ${vehicleModel}` : ''}${vehicleColor ? ` - ${vehicleColor}` : ''}] ${fullMessage}`;
    }

    const success = await sendFlashAlert({
      title: title.trim().toUpperCase(),
      message: fullMessage,
      priority,
      category,
      scope: targetScope,
      targetLabel,
      sender: 'ΓΡΑΜΜΑΤΕΙΑ',
      details: {
        plate: plate.trim().toUpperCase() || undefined,
        vehicleModel: vehicleModel.trim() || undefined,
        vehicleColor: vehicleColor.trim() || undefined,
        location: location.trim() || undefined,
        escapeDirection: escapeDirection.trim() || undefined,
        personDescription: personDescription.trim() || undefined,
        armedInfo: armedInfo.trim() || undefined,
      },
    });

    setIsSending(false);

    if (success) {
      setSuccessNotice('Το Επείγον Σήμα εκπέμφθηκε επιτυχώς σε πραγματικό χρόνο!');
      setTimeout(() => setSuccessNotice(null), 4000);
      setActiveTab('ACTIVE_LIST');
      // Reset form
      setTitle('');
      setMessage('');
      setPlate('');
      setVehicleModel('');
      setVehicleColor('');
      setLocation('');
      setEscapeDirection('');
      setPersonDescription('');
      setArmedInfo('');
    }
  };

  const filteredHistory = flashAlerts.filter((a) => {
    if (!historySearch.trim()) return true;
    const q = historySearch.toLowerCase();
    return (
      a.title.toLowerCase().includes(q) ||
      a.message.toLowerCase().includes(q) ||
      a.time.includes(q) ||
      (a.details?.plate && a.details.plate.toLowerCase().includes(q))
    );
  });

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border-2 border-red-500/40 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-red-950/90 via-slate-900 to-red-950/90 border-b border-red-500/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600/30 border border-red-400/50 flex items-center justify-center text-red-300 shadow-md">
              <Flame className="w-5 h-5 animate-pulse text-red-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider font-sans">
                  Επείγοντα Μηνύματα & Flash Alerts
                </h3>
                {unresolvedFlashAlerts.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-mono font-black animate-pulse">
                    {unresolvedFlashAlerts.length} ΕΝΕΡΓΑ
                  </span>
                )}
              </div>
              <p className="text-xs text-red-300/90 mt-0.5 font-medium">
                Άμεση εκπομπή τακτικών σημάτων σε όλα τα περιπολικά σε πραγματικό χρόνο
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

        {/* Tab Strip */}
        <div className="flex items-center gap-2 px-4 pt-3 pb-1 bg-slate-950/60 border-b border-white/10 text-xs shrink-0">
          <button
            onClick={() => setActiveTab('BROADCAST')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold transition cursor-pointer ${
              activeTab === 'BROADCAST'
                ? 'bg-red-600 text-white shadow-md shadow-red-950/50 border border-red-400/40'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Νέα Εκπομπή Σήματος</span>
          </button>

          <button
            onClick={() => setActiveTab('ACTIVE_LIST')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold transition cursor-pointer ${
              activeTab === 'ACTIVE_LIST'
                ? 'bg-amber-600 text-slate-950 shadow-md shadow-amber-950/50 border border-amber-300 font-black'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Ενεργά Σήματα ({unresolvedFlashAlerts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('HISTORY')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold transition cursor-pointer ${
              activeTab === 'HISTORY'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50 border border-blue-400/40'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Ιστορικό Σημάτων ({flashAlerts.length})</span>
          </button>
        </div>

        {/* Success Notice Bar */}
        {successNotice && (
          <div className="bg-emerald-600/90 text-white px-4 py-2 text-xs font-bold flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{successNotice}</span>
            </div>
            <button onClick={() => setSuccessNotice(null)} className="text-white/80 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* TAB 1: NEW BROADCAST */}
          {activeTab === 'BROADCAST' && (
            <div className="space-y-5">
              {/* Quick Template Buttons Strip */}
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Επιλογή Έτοιμου Προτύπου Σήματος (1-Click Fill)</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => applyTemplate('VEHICLE')}
                    className="p-2.5 rounded-2xl bg-slate-800/90 hover:bg-red-950/80 border border-red-500/30 hover:border-red-400 text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-red-300 font-bold mb-1">
                      <Car className="w-4 h-4 group-hover:scale-110 transition" />
                      <span>Αναζήτηση Οχήματος</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Κλοπή / Καταζητούμενο όχημα</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTemplate('ROBBERY')}
                    className="p-2.5 rounded-2xl bg-slate-800/90 hover:bg-red-950/80 border border-red-500/30 hover:border-red-400 text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-red-300 font-bold mb-1">
                      <ShieldAlert className="w-4 h-4 group-hover:scale-110 transition" />
                      <span>Ένοπλη Ληστεία</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Επικίνδυνοι / Ένοπλοι δράστες</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTemplate('DIRECTIVE')}
                    className="p-2.5 rounded-2xl bg-slate-800/90 hover:bg-amber-950/80 border border-amber-500/30 hover:border-amber-400 text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-amber-300 font-bold mb-1">
                      <Megaphone className="w-4 h-4 group-hover:scale-110 transition" />
                      <span>Έκτακτη Οδηγία</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Επιχειρησιακό κάλεσμα</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTemplate('BLOCKADE')}
                    className="p-2.5 rounded-2xl bg-slate-800/90 hover:bg-indigo-950/80 border border-indigo-500/30 hover:border-indigo-400 text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-indigo-300 font-bold mb-1">
                      <MapPin className="w-4 h-4 group-hover:scale-110 transition" />
                      <span>Μπλόκο / Αποκλεισμός</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Σημεία ελέγχου αξόνων</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTemplate('RECALL')}
                    className="p-2.5 rounded-2xl bg-slate-800/90 hover:bg-blue-950/80 border border-blue-500/30 hover:border-blue-400 text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-blue-300 font-bold mb-1">
                      <PhoneCall className="w-4 h-4 group-hover:scale-110 transition" />
                      <span>Επικοινωνία Κέντρου</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Άμεσο check-in ασυρμάτου</p>
                  </button>
                </div>
              </div>

              {/* Main Broadcast Form */}
              <form onSubmit={handleSend} className="space-y-4 bg-slate-950/70 p-4 sm:p-5 rounded-3xl border border-white/10">
                {/* Row 1: Priority & Scope Selector */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Priority Level */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">
                      ΕΠΙΠΕΔΟ ΠΡΟΤΕΡΑΙΟΤΗΤΑΣ
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setPriority('CRITICAL')}
                        className={`p-2 rounded-xl text-xs font-black border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          priority === 'CRITICAL'
                            ? 'bg-red-600 text-white border-red-400 shadow-md shadow-red-950/60'
                            : 'bg-slate-900 text-slate-400 border-white/10 hover:bg-white/5'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
                        <span>ΚΡΙΣΙΜΟ</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPriority('HIGH')}
                        className={`p-2 rounded-xl text-xs font-black border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          priority === 'HIGH'
                            ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md shadow-amber-950/60'
                            : 'bg-slate-900 text-slate-400 border-white/10 hover:bg-white/5'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                        <span>ΥΨΗΛΟ</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPriority('INFO')}
                        className={`p-2 rounded-xl text-xs font-black border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          priority === 'INFO'
                            ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-950/60'
                            : 'bg-slate-900 text-slate-400 border-white/10 hover:bg-white/5'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-blue-400" />
                        <span>ΕΝΗΜΕΡΩΣΗ</span>
                      </button>
                    </div>
                  </div>

                  {/* Target Audience / Scope */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase">
                      ΑΠΟΔΕΚΤΕΣ ΣΗΜΑΤΟΣ
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {[
                        { id: 'ALL', label: 'Όλοι' },
                        { id: 'A', label: "Α' Κέντρο" },
                        { id: 'B', label: "Β' Κέντρο" },
                        { id: 'E', label: "Ε' Κέντρο" },
                        { id: 'AKINHTA', label: 'Ακίνητοι' },
                        { id: 'SPECIFIC', label: 'Σταθμός' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setScope(item.id)}
                          className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer text-center ${
                            scope === item.id
                              ? 'bg-blue-600 text-white border-blue-400 shadow-xs'
                              : 'bg-slate-900 text-slate-400 border-white/10 hover:bg-white/5'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    {scope === 'SPECIFIC' && (
                      <div className="mt-2">
                        <select
                          value={specificStation}
                          onChange={(e) => setSpecificStation(e.target.value)}
                          className="w-full bg-slate-900 border border-blue-500/50 rounded-xl px-3 py-1.5 text-xs text-white font-mono font-bold focus:outline-hidden"
                          required
                        >
                          <option value="">-- Επιλέξτε Συγκεκριμένο Σταθμό --</option>
                          {allStations.map((code) => (
                            <option key={code} value={code}>
                              {code}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title Input */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1 uppercase">
                    ΤΙΤΛΟΣ ΣΗΜΑΤΟΣ / ΘΕΜΑ
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="π.χ. ΑΝΑΖΗΤΗΣΗ ΚΛΑΠΕΝΤΟΣ ΟΧΗΜΑΤΟΣ"
                    className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white font-black uppercase tracking-wide focus:border-red-400 focus:outline-hidden"
                  />
                </div>

                {/* Specialized Vehicle / Robbery Fast Inputs */}
                {category === 'WANTED_VEHICLE' && (
                  <div className="p-3 bg-red-950/30 rounded-2xl border border-red-500/30 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-red-300 mb-1">ΠΙΝΑΚΙΔΑ</label>
                      <input
                        type="text"
                        value={plate}
                        onChange={(e) => setPlate(e.target.value)}
                        placeholder="π.χ. ΥΖ-951"
                        className="w-full bg-slate-900 border border-red-400/40 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-mono font-black uppercase focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-red-300 mb-1">ΜΑΡΚΑ / ΜΟΝΤΕΛΟ</label>
                      <input
                        type="text"
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        placeholder="π.χ. YAMAHA TDM"
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-red-300 mb-1">ΧΡΩΜΑ</label>
                      <input
                        type="text"
                        value={vehicleColor}
                        onChange={(e) => setVehicleColor(e.target.value)}
                        placeholder="π.χ. ΜΑΥΡΟ"
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-red-300 mb-1">ΤΟΠΟΘΕΣΙΑ / ΚΑΤΕΥΘΥΝΣΗ</label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="π.χ. ΠΑΤΗΣΙΩΝ ΠΡΟΣ ΟΜΟΝΟΙΑ"
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase focus:outline-hidden"
                      />
                    </div>
                  </div>
                )}

                {category === 'WANTED_PERSON' && (
                  <div className="p-3 bg-red-950/30 rounded-2xl border border-red-500/30 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-red-300 mb-1">ΠΕΡΙΓΡΑΦΗ ΔΡΑΣΤΩΝ</label>
                      <input
                        type="text"
                        value={personDescription}
                        onChange={(e) => setPersonDescription(e.target.value)}
                        placeholder="π.χ. 2 ΑΝΔΡΕΣ, ΜΑΥΡΑ ΡΟΥΧΑ"
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-red-300 mb-1">ΟΠΛΙΣΜΟΣ</label>
                      <input
                        type="text"
                        value={armedInfo}
                        onChange={(e) => setArmedInfo(e.target.value)}
                        placeholder="π.χ. ΠΙΣΤΟΛΙ / ΜΑΧΑΙΡΙ"
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-red-300 mb-1">ΤΟΠΟΘΕΣΙΑ / ΔΙΑΦΥΓΗ</label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="π.χ. Λ. ΑΛΕΞΑΝΔΡΑΣ"
                        className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase focus:outline-hidden"
                      />
                    </div>
                  </div>
                )}

                {/* Message Body */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1 uppercase">
                    ΠΕΡΙΕΧΟΜΕΝΟ ΣΗΜΑΤΟΣ & ΕΠΙΧΕΙΡΗΣΙΑΚΕΣ ΟΔΗΓΙΕΣ
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Αναγράψτε τις ακριβείς λεπτομέρειες του σήματος, ύποπτα στοιχεία και εντολές..."
                    className="w-full bg-slate-900 border border-white/15 rounded-2xl p-3 text-xs text-white leading-relaxed focus:border-red-400 focus:outline-hidden"
                  />
                </div>

                {/* Submit Action */}
                <div className="flex items-center justify-between pt-2">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                    <span>Εκπομπή άμεσα σε όλες τις συνδεδεμένες συσκευές μέσω Firestore</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSending || !title.trim() || !message.trim()}
                    className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition shadow-lg shadow-red-950/60 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-102 active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSending ? 'Εκπομπή...' : 'Εκπομπη Σηματος (Flash)'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: ACTIVE SIGNALS LIVE TRACKER */}
          {activeTab === 'ACTIVE_LIST' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  ΖΩΝΤΑΝΑ ΕΝΕΡΓΑ ΣΗΜΑΤΑ ({unresolvedFlashAlerts.length})
                </h4>
                <span className="text-[11px] text-slate-400">
                  Τα σήματα αυτά εμφανίζονται σε banner στα περιπολικά
                </span>
              </div>

              {unresolvedFlashAlerts.length === 0 ? (
                <div className="text-center py-12 bg-slate-950/40 rounded-3xl border border-white/5 space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-200">Δεν υπάρχουν ενεργά επείγοντα σήματα</p>
                  <p className="text-xs text-slate-500">Όλα τα προηγούμενα σήματα έχουν ολοκληρωθεί</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {unresolvedFlashAlerts.map((alert) => {
                    const ackCount = (alert.acknowledgedBy || []).length;
                    return (
                      <div
                        key={alert.id}
                        className={`p-4 rounded-3xl border-2 transition backdrop-blur-md ${
                          alert.priority === 'CRITICAL'
                            ? 'bg-red-950/40 border-red-500/60 shadow-lg shadow-red-950/40'
                            : alert.priority === 'HIGH'
                            ? 'bg-amber-950/40 border-amber-500/60 shadow-lg shadow-amber-950/40'
                            : 'bg-blue-950/40 border-blue-500/60'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1.5 flex-1">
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

                            <h5 className="text-sm sm:text-base font-black text-white uppercase tracking-wide">
                              {alert.title}
                            </h5>

                            <p className="text-xs text-slate-200 leading-relaxed">
                              {alert.message}
                            </p>

                            {/* Acknowledged Patrols Tracking Strip */}
                            <div className="pt-2 flex items-center gap-2 flex-wrap text-xs">
                              <span className="font-bold text-emerald-400 flex items-center gap-1 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-1 rounded-xl">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Επιβεβαίωσαν ({ackCount} Σταθμοί):</span>
                              </span>
                              {ackCount > 0 ? (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {alert.acknowledgedBy?.map((code) => (
                                    <span
                                      key={code}
                                      className="px-2 py-0.5 rounded-lg bg-emerald-600/30 text-emerald-200 border border-emerald-400/40 font-mono text-[11px] font-bold"
                                    >
                                      {code}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">
                                  Αναμονή επιβεβαίωσης από τα πληρώματα...
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center sm:flex-col gap-2 shrink-0 pt-2 sm:pt-0">
                            <button
                              type="button"
                              onClick={() => resolveFlashAlert(alert.id)}
                              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                              title="Ολοκλήρωση / Λήξη σήματος (απόκρυψη από live banner)"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Λήξη Σήματος</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteFlashAlert(alert.id)}
                              className="p-1.5 rounded-xl bg-slate-800 hover:bg-red-600/30 text-slate-400 hover:text-red-300 border border-white/10 hover:border-red-400/40 transition cursor-pointer"
                              title="Οριστική διαγραφή"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ALERT HISTORY / ARCHIVE */}
          {activeTab === 'HISTORY' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  ΙΣΤΟΡΙΚΟ ΟΛΩΝ ΤΩΝ ΣΗΜΑΤΩΝ ({flashAlerts.length})
                </h4>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Αναζήτηση σε σήματα..."
                    className="w-full bg-slate-950 border border-white/15 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-hidden"
                  />
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <p className="text-center py-8 text-xs text-slate-500">Δεν βρέθηκαν σήματα στο ιστορικό</p>
              ) : (
                <div className="space-y-2.5">
                  {filteredHistory.map((alert) => (
                    <div
                      key={alert.id}
                      className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              alert.isActive
                                ? 'bg-red-600 text-white'
                                : 'bg-slate-800 text-slate-400 border border-white/10'
                            }`}
                          >
                            {alert.isActive ? 'ΕΝΕΡΓΟ' : 'ΟΛΟΚΛΗΡΩΘΗΚΕ'}
                          </span>
                          <span className="font-mono text-slate-300 font-bold">{alert.time}</span>
                          <span className="text-slate-400">Προς: {alert.targetLabel}</span>
                          {alert.resolvedAt && (
                            <span className="text-slate-500 text-[10px]">
                              (Λήξη: {new Date(alert.resolvedAt).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' })})
                            </span>
                          )}
                        </div>

                        <h6 className="font-bold text-white uppercase">{alert.title}</h6>
                        <p className="text-slate-300 text-[11px] leading-snug">{alert.message}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {alert.isActive ? (
                          <button
                            type="button"
                            onClick={() => resolveFlashAlert(alert.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-400/40 text-[11px] font-bold cursor-pointer"
                          >
                            Λήξη
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => deleteFlashAlert(alert.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 transition cursor-pointer"
                          title="Διαγραφή"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/90 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-400">
            Σύστημα Άμεσης Ειδοποίησης &bull; Α' Υποδιεύθυνση Περιπολικών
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
