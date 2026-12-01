import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useShift } from '../../context/ShiftContext';
import { ShiftForce, ShiftOfficers } from '../../types';
import {
  A_SERIES_ROWS,
  B_SERIES_ROWS,
  SPECIAL_A_STATIONS,
  INITIAL_AKINHTA_TARGETS,
  AkinhtoTargetItem,
  ALL_AVAILABLE_STATIONS,
  ALL_A_KENTRO_STATIONS,
  ALL_B_KENTRO_STATIONS,
  ALL_E_KENTRO_STATIONS,
  getLastSavedYparxousa,
} from '../../data/defaultData';
import { getShiftChronologicalKey } from '../../data/scheduleHelper';
import {
  normalizeStationCode,
  isStationEqual,
  isStationA,
  isStationB,
  isStationE,
  isKeyA,
  isKeyB,
} from '../../utils/textUtils';
import {
  X,
  Check,
  CheckCircle2,
  Calendar,
  Clock,
  RotateCcw,
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Shield,
  Users,
  Radio,
  Building,
  Sparkles,
} from 'lucide-react';

interface ShiftManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'REGISTER' | 'EDIT';
}

export const ShiftManagerModal: React.FC<ShiftManagerModalProps> = ({
  isOpen,
  onClose,
  mode,
}) => {
  const { shift, updateShiftMeta, updateForce, updateOfficers, updateStationRoster, getLatestForceBefore } = useShift();

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Helper to load targets based on shift registration mode
  const getInitialTargets = (currentShift: typeof shift, currentMode: 'REGISTER' | 'EDIT'): AkinhtoTargetItem[] => {
    // When registering or unregistered: first 3 are selected with NO pre-selected patrol car codes
    if (currentMode === 'REGISTER' || !currentShift.isRegistered || currentShift.status === 'UNREGISTERED') {
      return INITIAL_AKINHTA_TARGETS.map((t, idx) => ({
        ...t,
        assignedCode: '',
        isActive: idx < 3, // Target 1, 2, 3 are true, Target 4 (ΗΟΥΣ 100) is false
      }));
    }

    // In EDIT mode for already registered shift: preserve saved state
    if (currentShift.stations?.akinhta && currentShift.stations.akinhta.length > 0) {
      const matched = INITIAL_AKINHTA_TARGETS.map(t => {
        const found = currentShift.stations.akinhta.find(a => 
          a.label.toUpperCase() === t.label.toUpperCase() ||
          (t.id === 'TARGET_4' && a.label.toUpperCase().includes('ΗΟΥΣ')) ||
          (Boolean(t.assignedCode) && a.code === t.assignedCode)
        );
        return found ? { ...t, assignedCode: found.code || '', isActive: true } : { ...t, assignedCode: '', isActive: false };
      });

      const customOnes = currentShift.stations.akinhta
        .filter(a => !INITIAL_AKINHTA_TARGETS.some(t => 
          t.label.toUpperCase() === a.label.toUpperCase() ||
          (t.id === 'TARGET_4' && a.label.toUpperCase().includes('ΗΟΥΣ')) ||
          (Boolean(t.assignedCode) && t.assignedCode === a.code)
        ))
        .map((a, i) => ({
          id: `CUSTOM_${i}_${Date.now()}`,
          label: a.label,
          assignedCode: a.code || '',
          isActive: true,
          crewCount: a.crewCount || 2,
        }));

      return [...matched, ...customOnes];
    }

    return INITIAL_AKINHTA_TARGETS.map((t, idx) => ({
      ...t,
      assignedCode: '',
      isActive: idx < 3,
    }));
  };

  // Targets state (Step 1)
  const [targets, setTargets] = useState<AkinhtoTargetItem[]>(() => getInitialTargets(shift, mode));

  // Active Stations state (Steps 2, 3, 4)
  const [selectedA, setSelectedA] = useState<string[]>([]);
  const [selectedB, setSelectedB] = useState<string[]>([]);
  const [selectedE, setSelectedE] = useState<string[]>([]);

  // Sub-series switcher inside each step (A & B series operate in any center)
  const [step2Series, setStep2Series] = useState<'A' | 'B'>('A');
  const [step3Series, setStep3Series] = useState<'A' | 'B'>('B');
  const [step4Series, setStep4Series] = useState<'A' | 'B'>('A');

  // Shift Meta
  const [date, setDate] = useState(shift.date);
  const [timeRange, setTimeRange] = useState(shift.timeRange);
  const [shiftType, setShiftType] = useState(shift.shiftType);

  // Force state (Step 5)
  const [force, setForce] = useState<ShiftForce>({ ...shift.force });
  const [officers, setOfficers] = useState<ShiftOfficers>({ ...shift.officers });

  // Custom Target Input
  const [newTargetLabel, setNewTargetLabel] = useState('');
  const [newTargetCode, setNewTargetCode] = useState('');
  const [showAddTargetForm, setShowAddTargetForm] = useState(false);

  // Custom Station Input per Center (Step 2, 3, 4)
  const [customStationA, setCustomStationA] = useState('');
  const [customStationB, setCustomStationB] = useState('');
  const [customStationE, setCustomStationE] = useState('');

  const prevIsOpenRef = useRef(false);

  // Initialize or reset ONLY when modal opens (not on background shift re-fetches)
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setActiveStep(1);
      setDate(shift.date);
      setTimeRange(shift.timeRange);
      setShiftType(shift.shiftType);

      const isUnregistered = mode === 'REGISTER' || !shift.isRegistered || shift.status === 'UNREGISTERED';
      const aList = !isUnregistered && shift.stations?.aKentros?.length ? shift.stations.aKentros : [];
      const bList = !isUnregistered && shift.stations?.bKentros?.length ? shift.stations.bKentros : [];
      const eList = !isUnregistered && shift.stations?.eKentros?.length ? shift.stations.eKentros : [];
      setSelectedA([...aList]);
      setSelectedB([...bList]);
      setSelectedE([...eList]);
      setStep2Series('A');
      setStep3Series('A');
      setStep4Series('A');

      setTargets(getInitialTargets(shift, mode));

      if (isUnregistered) {
        const shiftKey = getShiftChronologicalKey(shift);
        const baseline = getLatestForceBefore ? getLatestForceBefore(shiftKey) : null;
        const initYparxousa = baseline?.yparxousa || shift.force?.yparxousa || getLastSavedYparxousa();
        const initKolyomenoi = typeof shift.force?.kolyomenoi === 'number' && shift.force.kolyomenoi > 0
          ? shift.force.kolyomenoi
          : (baseline?.kolyomenoi || 84);
        const initParousa = Math.max(0, initYparxousa - initKolyomenoi);
        setForce({
          ...shift.force,
          yparxousa: initYparxousa,
          kolyomenoi: initKolyomenoi,
          parousa: initParousa,
          seTomeis: 0,
          akinhtoi: 0,
          esoterikiYpiresia: initParousa,
          diatithemewnoiAstynomikoi: 0,
          diatithemenaMesa: 0,
          pragmatopoiithenta: 0,
        });
      } else {
        setForce({ ...shift.force });
      }
      setOfficers({ ...shift.officers });
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, shift, mode, getLatestForceBefore]);

  // Support pressing 'A' (English) or 'Α' (Greek) or 'B' / 'Β' to switch series tabs when not in text input
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }
      if (isKeyA(e)) {
        if (activeStep === 2) setStep2Series('A');
        else if (activeStep === 3) setStep3Series('A');
        else if (activeStep === 4) setStep4Series('A');
      } else if (isKeyB(e)) {
        if (activeStep === 2) setStep2Series('B');
        else if (activeStep === 3) setStep3Series('B');
        else if (activeStep === 4) setStep4Series('B');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeStep]);

  if (!isOpen) return null;

  // Real-time calculations
  const activeTargets = targets.filter(t => t.isActive);
  const activeTargetsCount = activeTargets.length;
  const akinhtoiForceCount = activeTargetsCount * 2;

  const yparxousaNum = typeof force.yparxousa === 'number' && !isNaN(force.yparxousa) ? force.yparxousa : (Number(force.yparxousa) || 0);
  const kolyomenoiNum = typeof force.kolyomenoi === 'number' && !isNaN(force.kolyomenoi) ? force.kolyomenoi : (Number(force.kolyomenoi) || 0);
  const calculatedParousa = Math.max(0, yparxousaNum - kolyomenoiNum);
  const seTomeisNum = typeof force.seTomeis === 'number' && !isNaN(force.seTomeis) ? force.seTomeis : (Number(force.seTomeis) || 0);
  const calculatedEsoteriki = Math.max(0, calculatedParousa - seTomeisNum - akinhtoiForceCount);

  // Total stations count (including active Akinhta targets and Centers)
  const totalStationsCount = selectedA.length + selectedB.length + selectedE.length + activeTargetsCount;

  // Toggle station selection for A' Kentro (supports stations from Series A or Series B)
  const toggleStationA = (code: string) => {
    const norm = normalizeStationCode(code);
    if (isAkinhtoAssigned(norm)) return; // Locked: assigned to an Akinhto target
    if (selectedA.some(c => isStationEqual(c, norm))) {
      setSelectedA(selectedA.filter(c => !isStationEqual(c, norm)));
    } else {
      setSelectedB(selectedB.filter(c => !isStationEqual(c, norm)));
      setSelectedE(selectedE.filter(c => !isStationEqual(c, norm)));
      setSelectedA([...selectedA, norm]);
    }
  };

  // Toggle station selection for B' Kentro (supports stations from Series B or Series A)
  const toggleStationB = (code: string) => {
    const norm = normalizeStationCode(code);
    if (isAkinhtoAssigned(norm)) return; // Locked: assigned to an Akinhto target
    if (selectedB.some(c => isStationEqual(c, norm))) {
      setSelectedB(selectedB.filter(c => !isStationEqual(c, norm)));
    } else {
      setSelectedA(selectedA.filter(c => !isStationEqual(c, norm)));
      setSelectedE(selectedE.filter(c => !isStationEqual(c, norm)));
      setSelectedB([...selectedB, norm]);
    }
  };

  // Toggle station selection for E' Kentro (supports stations from Series A or Series B)
  const toggleStationE = (code: string) => {
    const norm = normalizeStationCode(code);
    if (isAkinhtoAssigned(norm)) return; // Locked: assigned to an Akinhto target
    if (selectedE.some(c => isStationEqual(c, norm))) {
      setSelectedE(selectedE.filter(c => !isStationEqual(c, norm)));
    } else {
      setSelectedA(selectedA.filter(c => !isStationEqual(c, norm)));
      setSelectedB(selectedB.filter(c => !isStationEqual(c, norm)));
      setSelectedE([...selectedE, norm]);
    }
  };

  // Check if a station code is currently assigned as an Akinhto in Step 1
  const isAkinhtoAssigned = (code: string) => {
    if (!code || !code.trim()) return false;
    return activeTargets.some(t => Boolean(t.assignedCode && t.assignedCode.trim()) && isStationEqual(t.assignedCode, code));
  };

  // Helper to format station option label in Step 1
  const getStationOptionLabel = (code: string, currentTargetId: string) => {
    const otherTarget = targets.find(t => t.id !== currentTargetId && t.isActive && Boolean(t.assignedCode && t.assignedCode.trim()) && isStationEqual(t.assignedCode, code));
    if (otherTarget) {
      return `${code} (σε ${otherTarget.label})`;
    }
    if (selectedA.some(c => isStationEqual(c, code))) {
      return `${code} (σε Α' Κέντρο)`;
    }
    if (selectedB.some(c => isStationEqual(c, code))) {
      return `${code} (σε Β' Κέντρο)`;
    }
    if (selectedE.some(c => isStationEqual(c, code))) {
      return `${code} (σε Ε' Κέντρο)`;
    }
    return code;
  };

  // Reusable station button renderer with clear multi-center states
  const renderStationCardButton = (
    code: string,
    currentCenter: 'A' | 'B' | 'E',
    onToggle: (c: string) => void
  ) => {
    const isSelectedInCurrent =
      currentCenter === 'A' ? selectedA.some(c => isStationEqual(c, code)) :
      currentCenter === 'B' ? selectedB.some(c => isStationEqual(c, code)) :
      selectedE.some(c => isStationEqual(c, code));

    const isInA = selectedA.some(c => isStationEqual(c, code));
    const isInB = selectedB.some(c => isStationEqual(c, code));
    const isInE = selectedE.some(c => isStationEqual(c, code));
    const isAkinhto = isAkinhtoAssigned(code);

    let activeStyle = 'bg-blue-600 text-white border-blue-400/80 shadow-md shadow-blue-950/50';
    if (currentCenter === 'B') {
      activeStyle = 'bg-emerald-600 text-white border-emerald-400/80 shadow-md shadow-emerald-950/50';
    } else if (currentCenter === 'E') {
      activeStyle = 'bg-purple-600 text-white border-purple-400/80 shadow-md shadow-purple-950/50';
    }

    let badgeText = '';
    if (isAkinhto) {
      badgeText = '(Ακίνητο)';
    } else if (isSelectedInCurrent) {
      badgeText = '✓ Επιλεγμένος';
    } else if (isInA && currentCenter !== 'A') {
      badgeText = '(σε Α\')';
    } else if (isInB && currentCenter !== 'B') {
      badgeText = '(σε Β\')';
    } else if (isInE && currentCenter !== 'E') {
      badgeText = '(σε Ε\')';
    }

    return (
      <button
        key={`${currentCenter}_${code}`}
        type="button"
        disabled={isAkinhto}
        onClick={() => onToggle(code)}
        title={isAkinhto ? `Ο σταθμός ${code} είναι δεσμευμένος σε ακίνητο στόχο και δεν μπορεί να επιλεγεί σε κέντρο.` : undefined}
        className={`py-2 px-1.5 rounded-xl font-mono text-xs font-black transition border text-center flex flex-col items-center justify-center gap-0.5 ${
          isAkinhto
            ? 'bg-amber-950/20 text-amber-400/60 border-amber-500/20 cursor-not-allowed opacity-60'
            : isSelectedInCurrent
            ? `${activeStyle} cursor-pointer`
            : isInA && currentCenter !== 'A'
            ? 'bg-blue-950/40 text-blue-300 border-blue-500/30 hover:border-blue-400/60 cursor-pointer'
            : isInB && currentCenter !== 'B'
            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30 hover:border-emerald-400/60 cursor-pointer'
            : isInE && currentCenter !== 'E'
            ? 'bg-purple-950/40 text-purple-300 border-purple-500/30 hover:border-purple-400/60 cursor-pointer'
            : 'bg-slate-900/60 text-slate-400 border-white/10 hover:border-white/25 hover:text-white cursor-pointer'
        }`}
      >
        <span>{code}</span>
        {badgeText && (
          <span className="text-[9px] font-sans font-semibold tracking-tight">
            {badgeText}
          </span>
        )}
      </button>
    );
  };

  // Reusable Series A renderer (Special stations ONLY for A' Kentro + all station boxes)
  const renderSeriesAContent = (center: 'A' | 'B' | 'E', onToggle: (c: string) => void) => (
    <div className="space-y-3">
      {/* Special Stations Box - ONLY for A' Kentro */}
      {center === 'A' && (
        <div className="p-3.5 bg-blue-950/30 border border-blue-400/30 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-blue-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>ΕΙΔΙΚΟΙ ΣΤΑΘΜΟΙ</span>
            </span>
            <span className="text-[10px] text-slate-400">Ξεχωριστοί</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {SPECIAL_A_STATIONS.map(code => renderStationCardButton(code, center, onToggle))}
          </div>
        </div>
      )}

      {/* All A Stations: only the station boxes */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {A_SERIES_ROWS.flatMap(series => series.stations).map(code =>
          renderStationCardButton(code, center, onToggle)
        )}
      </div>
    </div>
  );

  // Reusable Series B renderer: only the station boxes
  const renderSeriesBContent = (center: 'A' | 'B' | 'E', onToggle: (c: string) => void) => (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
      {B_SERIES_ROWS.flatMap(series => series.stations).map(code =>
        renderStationCardButton(code, center, onToggle)
      )}
    </div>
  );

  // Toggle Akinhto target in Step 1
  const toggleTargetActive = (id: string) => {
    setTargets(prev => {
      const target = prev.find(t => t.id === id);
      if (!target) return prev;
      const nextActive = !target.isActive;
      const assigned = normalizeStationCode(target.assignedCode).trim();

      if (nextActive && assigned) {
        // If activating with an assigned code, remove it from other targets and centers
        setSelectedA(s => s.filter(c => !isStationEqual(c, assigned)));
        setSelectedB(s => s.filter(c => !isStationEqual(c, assigned)));
        setSelectedE(s => s.filter(c => !isStationEqual(c, assigned)));

        return prev.map(t => {
          if (t.id === id) return { ...t, isActive: true };
          if (t.id !== id && isStationEqual(t.assignedCode, assigned)) {
            return { ...t, assignedCode: '' };
          }
          return t;
        });
      }

      return prev.map(t => t.id === id ? { ...t, isActive: nextActive } : t);
    });
  };

  // Update target assigned station code (from dropdown or manual typing)
  const updateTargetCode = (id: string, newCode: string) => {
    const formatted = normalizeStationCode(newCode);
    const clean = formatted.trim();

    setTargets(prev =>
      prev.map(t => {
        if (t.id === id) {
          return { ...t, assignedCode: formatted };
        }
        // Disallow duplicate code across Akinhta targets: clear from other targets
        if (clean && isStationEqual(t.assignedCode, clean)) {
          return { ...t, assignedCode: '' };
        }
        return t;
      })
    );

    // If assigned to an Akinhto, remove from centers immediately
    if (clean) {
      setSelectedA(prev => prev.filter(c => !isStationEqual(c, clean)));
      setSelectedB(prev => prev.filter(c => !isStationEqual(c, clean)));
      setSelectedE(prev => prev.filter(c => !isStationEqual(c, clean)));
    }
  };

  // Add custom Akinhto target
  const handleAddCustomTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTargetLabel.trim() || !newTargetCode.trim()) return;
    const cleanCode = normalizeStationCode(newTargetCode).trim();
    const newTarget: AkinhtoTargetItem = {
      id: `CUSTOM_${Date.now()}`,
      label: newTargetLabel.trim().toUpperCase(),
      assignedCode: cleanCode,
      isActive: true,
      crewCount: 2,
    };

    // Remove from other targets if duplicate
    setTargets(prev => [
      ...prev.map(t => (cleanCode && isStationEqual(t.assignedCode, cleanCode)) ? { ...t, assignedCode: '' } : t),
      newTarget
    ]);

    // Remove from centers
    if (cleanCode) {
      setSelectedA(prev => prev.filter(c => !isStationEqual(c, cleanCode)));
      setSelectedB(prev => prev.filter(c => !isStationEqual(c, cleanCode)));
      setSelectedE(prev => prev.filter(c => !isStationEqual(c, cleanCode)));
    }

    setNewTargetLabel('');
    setNewTargetCode('');
    setShowAddTargetForm(false);
  };

  // Add custom station to a specific center (A, B, or E)
  const handleAddCustomStation = (center: 'A' | 'B' | 'E', rawCode: string) => {
    const clean = normalizeStationCode(rawCode).trim();
    if (!clean) return;

    if (center === 'A') {
      if (!selectedA.some(c => isStationEqual(c, clean))) {
        setSelectedB(prev => prev.filter(c => !isStationEqual(c, clean)));
        setSelectedE(prev => prev.filter(c => !isStationEqual(c, clean)));
        setTargets(prev => prev.map(t => isStationEqual(t.assignedCode, clean) ? { ...t, assignedCode: '' } : t));
        setSelectedA(prev => [...prev, clean]);
      }
      setCustomStationA('');
    } else if (center === 'B') {
      if (!selectedB.some(c => isStationEqual(c, clean))) {
        setSelectedA(prev => prev.filter(c => !isStationEqual(c, clean)));
        setSelectedE(prev => prev.filter(c => !isStationEqual(c, clean)));
        setTargets(prev => prev.map(t => isStationEqual(t.assignedCode, clean) ? { ...t, assignedCode: '' } : t));
        setSelectedB(prev => [...prev, clean]);
      }
      setCustomStationB('');
    } else if (center === 'E') {
      if (!selectedE.some(c => isStationEqual(c, clean))) {
        setSelectedA(prev => prev.filter(c => !isStationEqual(c, clean)));
        setSelectedB(prev => prev.filter(c => !isStationEqual(c, clean)));
        setTargets(prev => prev.map(t => isStationEqual(t.assignedCode, clean) ? { ...t, assignedCode: '' } : t));
        setSelectedE(prev => [...prev, clean]);
      }
      setCustomStationE('');
    }
  };

  // Helper to get custom stations in a center that are not in standard grid
  const getCustomSelectedStations = (center: 'A' | 'B' | 'E') => {
    const list = center === 'A' ? selectedA : center === 'B' ? selectedB : selectedE;
    return list.filter(code => {
      const isStdA = ALL_A_KENTRO_STATIONS.some(s => isStationEqual(s, code));
      const isStdB = ALL_B_KENTRO_STATIONS.some(s => isStationEqual(s, code));
      const isSpec = SPECIAL_A_STATIONS.some(s => isStationEqual(s, code));
      return !isStdA && !isStdB && !isSpec;
    });
  };

  // Clear all selections
  const handleClearAll = () => {
    setSelectedA([]);
    setSelectedB([]);
    setSelectedE([]);
    setTargets(targets.map(t => ({ ...t, isActive: false, assignedCode: '' })));
  };

  // Submit and save shift configuration
  const handleFinalSubmit = async () => {
    const finalAkinhtaList = activeTargets.map(t => ({
      code: normalizeStationCode(t.assignedCode),
      label: t.label.trim(),
      crewCount: t.crewCount || 2,
    })).filter(t => t.code.length > 0);

    const akinhtaCodes = finalAkinhtaList.map(a => a.code);

    // Centers should strictly exclude any patrol assigned to Akinhta targets
    const finalSelectedA = selectedA
      .map(normalizeStationCode)
      .filter(c => !akinhtaCodes.some(ac => isStationEqual(ac, c)));
    const finalSelectedB = selectedB
      .map(normalizeStationCode)
      .filter(c => !akinhtaCodes.some(ac => isStationEqual(ac, c)));
    const finalSelectedE = selectedE
      .map(normalizeStationCode)
      .filter(c => !akinhtaCodes.some(ac => isStationEqual(ac, c)));

    const calculatedDiatithemenaMesa = finalSelectedA.length + finalSelectedB.length + finalSelectedE.length + finalAkinhtaList.length;

    const finalForce: ShiftForce = {
      ...force,
      yparxousa: yparxousaNum,
      kolyomenoi: kolyomenoiNum,
      parousa: calculatedParousa,
      seTomeis: seTomeisNum,
      akinhtoi: akinhtoiForceCount,
      esoterikiYpiresia: calculatedEsoteriki,
      diatithemewnoiAstynomikoi: calculatedParousa,
      diatithemenaMesa: calculatedDiatithemenaMesa,
    };

    // Single atomic update
    await updateShiftMeta({
      stations: {
        aKentros: finalSelectedA,
        bKentros: finalSelectedB,
        eKentros: finalSelectedE,
        akinhta: finalAkinhtaList,
      },
      force: finalForce,
      officers,
      date,
      timeRange,
      shiftType,
      isRegistered: true,
      status: 'ACTIVE',
    });

    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 z-50 animate-fadeIn">
      <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Top Header */}
        <div className="bg-slate-950/90 text-white px-5 py-3.5 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-black text-sm sm:text-base text-white tracking-wide uppercase font-sans">
                {mode === 'REGISTER' ? 'ΚΑΤΑΧΩΡΙΣΗ ΣΤΑΘΜΩΝ & ΔΥΝΑΜΗΣ ΒΑΡΔΙΑΣ' : 'ΕΠΕΞΕΡΓΑΣΙΑ ΣΤΑΘΜΩΝ & ΔΥΝΑΜΗΣ ΒΑΡΔΙΑΣ'}
              </h2>
              <p className="text-[11px] text-slate-400">
                Ολοκληρώστε τα 5 βήματα για να καταχωρίσετε τους σταθμούς και τη δύναμη.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition border border-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shift Information Bar matching Screenshots 51, 52, 53 */}
        <div className="bg-slate-950/70 border-b border-white/10 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-lg bg-blue-600 text-white font-black text-[10px] uppercase font-mono tracking-wider">
              {mode === 'REGISTER' ? '+ ΚΑΤΑΧΩΡΙΣΗ' : 'ΕΠΕΞΕΡΓΑΣΙΑ'}
            </span>
            <div className="flex items-center gap-1 text-slate-300 font-mono text-[11px]">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <strong className="text-white">{date}</strong>
              <span className="text-white/20 mx-1">•</span>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <strong className="text-white">{timeRange}</strong>
              <span className="text-white/20 mx-1">•</span>
              <span className="text-slate-300">
                Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ ({shiftType === 'MORNING' ? 'Πρωινή' : shiftType === 'AFTERNOON' ? 'Απογευματινή' : 'Νυχτερινή'})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-xl bg-blue-900/40 border border-blue-400/30 text-blue-200 font-bold font-mono text-xs">
              Σταθμοί: <strong>{totalStationsCount}</strong>
            </span>
            <button
              type="button"
              onClick={handleClearAll}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 text-xs font-semibold transition cursor-pointer"
              title="Εκκαθάριση όλων των επιλογών σταθμών"
            >
              <RotateCcw className="w-3 h-3 text-amber-400" />
              <span>Εκκαθάριση</span>
            </button>
          </div>
        </div>

        {/* 5-Step Navigation Tabs matching Screenshots 51, 52, 53 */}
        <div className="bg-slate-900/90 border-b border-white/10 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto shrink-0 no-scrollbar">
          <div className="flex items-center gap-1.5">
            {/* Step 1: Akinhta */}
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeStep === 1
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-950/50 border border-amber-400/40'
                  : activeTargetsCount > 0
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {activeTargetsCount > 0 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <span className="w-4 h-4 rounded-full bg-white/10 text-[10px] flex items-center justify-center font-mono">1</span>}
              <span>1. Ακίνητα</span>
            </button>

            {/* Step 2: A' Kentro */}
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeStep === 2
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50 border border-blue-400/40'
                  : selectedA.length > 0
                  ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30 hover:bg-blue-500/25'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white/10 text-[10px] flex items-center justify-center font-mono">2</span>
              <span>2. Α' Κέντρο</span>
              {selectedA.length > 0 && <span className="ml-1 text-[10px] font-mono text-blue-300">({selectedA.length})</span>}
            </button>

            {/* Step 3: B' Kentro */}
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeStep === 3
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50 border border-emerald-400/40'
                  : selectedB.length > 0
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white/10 text-[10px] flex items-center justify-center font-mono">3</span>
              <span>3. Β' Κέντρο</span>
              {selectedB.length > 0 && <span className="ml-1 text-[10px] font-mono text-emerald-300">({selectedB.length})</span>}
            </button>

            {/* Step 4: E' Kentro */}
            <button
              type="button"
              onClick={() => setActiveStep(4)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeStep === 4
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-950/50 border border-purple-400/40'
                  : selectedE.length > 0
                  ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30 hover:bg-purple-500/25'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white/10 text-[10px] flex items-center justify-center font-mono">4</span>
              <span>4. Ε' Κέντρο</span>
              {selectedE.length > 0 && <span className="ml-1 text-[10px] font-mono text-purple-300">({selectedE.length})</span>}
            </button>

            {/* Step 5: Dynami */}
            <button
              type="button"
              onClick={() => setActiveStep(5)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeStep === 5
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50 border border-indigo-400/40'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white/10 text-[10px] flex items-center justify-center font-mono">5</span>
              <span>5. Δύναμη</span>
            </button>
          </div>
        </div>

        {/* Modal Main Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* STEP 1: AKINHTA (Screenshot 51) */}
          {activeStep === 1 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-amber-300 flex items-center gap-2">
                    <span>🟠 1. ΑΚΙΝΗΤΟΙ ΣΤΟΧΟΙ & ΑΝΑΘΕΣΗ ΣΤΑΘΜΩΝ</span>
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/30">
                  Ενεργοί Στόχοι: <strong>{activeTargetsCount}</strong> (Δύναμη: {akinhtoiForceCount} άτομα)
                </span>
              </div>

              {/* Grid of Targets */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {targets.map((t, idx) => (
                  <div
                    key={t.id}
                    className={`p-3.5 rounded-2xl border transition ${
                      t.isActive
                        ? 'bg-amber-950/30 border-amber-400/60 shadow-lg shadow-amber-950/40'
                        : 'bg-slate-900/60 border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={t.isActive}
                          onChange={() => toggleTargetActive(t.id)}
                          className="w-4 h-4 rounded bg-slate-900 border-white/30 text-amber-500 accent-amber-500 cursor-pointer"
                        />
                        <span className="text-xs font-bold text-white leading-tight">
                          {idx + 1}. {t.label}
                        </span>
                      </label>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30">
                          Ακίνητο • 2 άτομα
                        </span>
                        {t.id.startsWith('CUSTOM_') && (
                          <button
                            type="button"
                            onClick={() => setTargets(targets.filter(item => item.id !== t.id))}
                            className="text-slate-500 hover:text-red-400 p-1 rounded-lg hover:bg-red-500/10 transition cursor-pointer"
                            title="Διαγραφή προσαρμοσμένου στόχου"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-300 font-semibold flex items-center gap-1.5">
                          <span>Κωδικός Σταθμού:</span>
                          <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">
                            (πληκτρολόγηση ή επιλογή από λίστα)
                          </span>
                        </span>
                        {t.assignedCode && (
                          <span className="text-xs font-mono font-black text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-lg border border-amber-400/30">
                            {t.assignedCode}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {/* 1. Direct text writing input */}
                        <div className="relative">
                          <input
                            type="text"
                            list={`stations-datalist-${t.id}`}
                            value={t.assignedCode}
                            onChange={e => updateTargetCode(t.id, e.target.value)}
                            disabled={!t.isActive}
                            placeholder="✏️ Γράψτε σταθμό..."
                            className={`w-full text-xs font-mono font-bold px-2.5 py-1.5 rounded-xl border transition focus:outline-hidden ${
                              t.isActive
                                ? 'bg-slate-950 border-amber-400/70 text-amber-200 placeholder:text-slate-600 focus:border-amber-400 focus:ring-1 focus:ring-amber-400'
                                : 'bg-slate-950/40 border-white/10 text-slate-500 placeholder:text-slate-700 cursor-not-allowed'
                            }`}
                          />
                          <datalist id={`stations-datalist-${t.id}`}>
                            {ALL_AVAILABLE_STATIONS.map(c => (
                              <option key={c} value={c} />
                            ))}
                          </datalist>
                        </div>

                        {/* 2. Dropdown list */}
                        <div>
                          <select
                            value={ALL_AVAILABLE_STATIONS.find(c => isStationEqual(c, t.assignedCode)) || ''}
                            onChange={e => {
                              if (e.target.value) {
                                updateTargetCode(t.id, e.target.value);
                              }
                            }}
                            disabled={!t.isActive}
                            className={`w-full text-xs font-mono font-bold px-2.5 py-1.5 rounded-xl border transition focus:outline-hidden cursor-pointer ${
                              t.isActive
                                ? 'bg-slate-950 border-white/20 text-slate-200 hover:border-amber-400/50'
                                : 'bg-slate-950/40 border-white/10 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <option value="">📋 Επιλογή από λίστα...</option>
                            <optgroup label="Σταθμοί Α' Κέντρου (Α 1-1 έως Α 9-6 & Ειδικοί)">
                              {ALL_A_KENTRO_STATIONS.map(c => (
                                <option key={c} value={c}>
                                  {getStationOptionLabel(c, t.id)}
                                </option>
                              ))}
                              {SPECIAL_A_STATIONS.filter(s => !ALL_A_KENTRO_STATIONS.includes(s)).map(c => (
                                <option key={c} value={c}>
                                  {getStationOptionLabel(c, t.id)}
                                </option>
                              ))}
                            </optgroup>
                            <optgroup label="Σταθμοί Β' Κέντρου (Β 1-1 έως Β 9-6)">
                              {ALL_B_KENTRO_STATIONS.map(c => (
                                <option key={c} value={c}>
                                  {getStationOptionLabel(c, t.id)}
                                </option>
                              ))}
                            </optgroup>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Custom Target Button & Form */}
              <div className="pt-2">
                {!showAddTargetForm ? (
                  <button
                    type="button"
                    onClick={() => setShowAddTargetForm(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/15 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>+ Προσθήκη Άλλου Ακίνητου Στόχου</span>
                  </button>
                ) : (
                  <form onSubmit={handleAddCustomTarget} className="p-3.5 bg-slate-950/80 border border-amber-400/40 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-amber-300">Νέος Ακίνητος Στόχος:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Περιγραφή Στόχου (π.χ. ΠΡΕΣΒΕΙΑ ΓΑΛΛΙΑΣ)"
                        value={newTargetLabel}
                        onChange={e => setNewTargetLabel(e.target.value)}
                        required
                        className="px-3 py-1.5 bg-slate-900 border border-white/20 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-amber-400"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="✏️ Γράψτε σταθμό..."
                          value={newTargetCode}
                          onChange={e => setNewTargetCode(e.target.value)}
                          list="custom-new-stations-datalist"
                          required
                          className="px-2.5 py-1.5 bg-slate-900 border border-white/20 rounded-xl text-xs text-white font-mono placeholder:text-slate-500 focus:outline-hidden focus:border-amber-400"
                        />
                        <select
                          value={ALL_AVAILABLE_STATIONS.includes(newTargetCode) ? newTargetCode : ''}
                          onChange={e => {
                            if (e.target.value) setNewTargetCode(e.target.value);
                          }}
                          className="px-2 py-1.5 bg-slate-900 border border-white/20 rounded-xl text-xs text-slate-300 font-mono cursor-pointer focus:outline-hidden"
                        >
                          <option value="">📋 Επιλογή από λίστα...</option>
                          <optgroup label="Σταθμοί Α' Κέντρου (Α 1-1 έως Α 9-6 & Ειδικοί)">
                            {ALL_A_KENTRO_STATIONS.map(c => (
                              <option key={c} value={c}>
                                {getStationOptionLabel(c, '')}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Σταθμοί Β' Κέντρου (Β 1-1 έως Β 9-6)">
                            {ALL_B_KENTRO_STATIONS.map(c => (
                              <option key={c} value={c}>
                                {getStationOptionLabel(c, '')}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                        <datalist id="custom-new-stations-datalist">
                          {ALL_AVAILABLE_STATIONS.map(c => (
                            <option key={c} value={c} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddTargetForm(false)}
                        className="px-3 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        Ακύρωση
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                      >
                        Προσθήκη Στόχου
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: STATHMOI A' KENTROU */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-blue-300 flex items-center gap-2">
                    <span>Βήμα 2 από 5: Σταθμοί Α' Κέντρου</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Επιλέξτε τους σταθμούς που θα εργαστούν στο Α' Κέντρο. Μπορείτε να διαλέξετε σταθμούς από τους Σταθμούς Α ή τους Σταθμούς Β.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-blue-900/60 border border-blue-400/40 text-blue-200 font-mono text-xs font-bold">
                    Σύνολο Α' Κέντρου: {selectedA.length}
                  </span>
                </div>
              </div>

              {/* Series Switcher inside A' Kentro */}
              <div className="flex items-center gap-2 p-1.5 bg-slate-900/90 border border-white/10 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setStep2Series('A')}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                    step2Series === 'A'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Σταθμοί Α</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">
                    {selectedA.filter(c => isStationA(c) || SPECIAL_A_STATIONS.some(s => isStationEqual(s, c))).length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep2Series('B')}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                    step2Series === 'B'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Σταθμοί Β</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">
                    {selectedA.filter(c => isStationB(c)).length}
                  </span>
                </button>
              </div>

              {/* Selected Stations Grid */}
              {step2Series === 'A'
                ? renderSeriesAContent('A', toggleStationA)
                : renderSeriesBContent('A', toggleStationA)}

              {/* Discreet Custom Station Input Panel for A' Center */}
              <div className="p-3 bg-slate-950/80 border border-blue-400/30 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-blue-400" />
                    <span>Προσθήκη Έκτακτου / Ειδικού Σταθμού Α' Κέντρου (π.χ. Α 3-8, Β 1-9)</span>
                  </span>
                  <span className="text-[10px] text-slate-400">Πληκτρολογήστε κωδικό</span>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddCustomStation('A', customStationA);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="π.χ. Α 3-8"
                    value={customStationA}
                    onChange={(e) => setCustomStationA(e.target.value.toUpperCase())}
                    className="flex-1 px-3 py-1.5 bg-slate-900 border border-white/20 rounded-xl text-xs font-mono font-bold text-white placeholder:text-slate-600 focus:outline-hidden focus:border-blue-400"
                  />
                  <button
                    type="submit"
                    disabled={!customStationA.trim()}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Προσθήκη</span>
                  </button>
                </form>

                {getCustomSelectedStations('A').length > 0 && (
                  <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10.5px] text-slate-400 mr-1">Έκτακτοι Σταθμοί Α' Κέντρου:</span>
                    {getCustomSelectedStations('A').map(code => (
                      <span
                        key={code}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/20 border border-blue-400/40 text-blue-200 font-mono text-xs font-bold"
                      >
                        <span>{code}</span>
                        <button
                          type="button"
                          onClick={() => toggleStationA(code)}
                          className="text-blue-300 hover:text-red-300 p-0.5 hover:bg-red-500/20 rounded transition cursor-pointer"
                          title={`Αφαίρεση σταθμού ${code}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: STATHMOI B' KENTROU */}
          {activeStep === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-emerald-300 flex items-center gap-2">
                    <span>Βήμα 3 από 5: Σταθμοί Β' Κέντρου</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Επιλέξτε τους σταθμούς που θα εργαστούν στο Β' Κέντρο (Σταθμοί Α ή Σταθμοί Β).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-400/40 text-emerald-200 font-mono text-xs font-bold">
                    Σύνολο Β' Κέντρου: {selectedB.length}
                  </span>
                </div>
              </div>

              {/* Series Switcher inside B' Kentro */}
              <div className="flex items-center gap-2 p-1.5 bg-slate-900/90 border border-white/10 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setStep3Series('A')}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                    step3Series === 'A'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Σταθμοί Α</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">
                    {selectedB.filter(c => isStationA(c)).length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep3Series('B')}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                    step3Series === 'B'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Σταθμοί Β</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">
                    {selectedB.filter(c => isStationB(c)).length}
                  </span>
                </button>
              </div>

              {/* Selected Stations Grid */}
              {step3Series === 'A'
                ? renderSeriesAContent('B', toggleStationB)
                : renderSeriesBContent('B', toggleStationB)}

              {/* Discreet Custom Station Input Panel for B' Center */}
              <div className="p-3 bg-slate-950/80 border border-emerald-400/30 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Προσθήκη Έκτακτου / Ειδικού Σταθμού Β' Κέντρου (π.χ. Β 3-8, Α 1-9)</span>
                  </span>
                  <span className="text-[10px] text-slate-400">Πληκτρολογήστε κωδικό</span>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddCustomStation('B', customStationB);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="π.χ. Β 3-8"
                    value={customStationB}
                    onChange={(e) => setCustomStationB(e.target.value.toUpperCase())}
                    className="flex-1 px-3 py-1.5 bg-slate-900 border border-white/20 rounded-xl text-xs font-mono font-bold text-white placeholder:text-slate-600 focus:outline-hidden focus:border-emerald-400"
                  />
                  <button
                    type="submit"
                    disabled={!customStationB.trim()}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Προσθήκη</span>
                  </button>
                </form>

                {getCustomSelectedStations('B').length > 0 && (
                  <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10.5px] text-slate-400 mr-1">Έκτακτοι Σταθμοί Β' Κέντρου:</span>
                    {getCustomSelectedStations('B').map(code => (
                      <span
                        key={code}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-mono text-xs font-bold"
                      >
                        <span>{code}</span>
                        <button
                          type="button"
                          onClick={() => toggleStationB(code)}
                          className="text-emerald-300 hover:text-red-300 p-0.5 hover:bg-red-500/20 rounded transition cursor-pointer"
                          title={`Αφαίρεση σταθμού ${code}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: STATHMOI E' KENTROU */}
          {activeStep === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-purple-300 flex items-center gap-2">
                    <span>Βήμα 4 από 5: Σταθμοί Ε' Κέντρου</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Επιλέξτε τους σταθμούς που θα εργαστούν στο Ε' Κέντρο (Σταθμοί Α ή Σταθμοί Β).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-purple-900/60 border border-purple-400/40 text-purple-200 font-mono text-xs font-bold">
                    Σύνολο Ε' Κέντρου: {selectedE.length}
                  </span>
                </div>
              </div>

              {/* Series Switcher inside E' Kentro */}
              <div className="flex items-center gap-2 p-1.5 bg-slate-900/90 border border-white/10 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setStep4Series('A')}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                    step4Series === 'A'
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-950/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Σταθμοί Α</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">
                    {selectedE.filter(c => isStationA(c)).length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep4Series('B')}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                    step4Series === 'B'
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-950/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Σταθμοί Β</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">
                    {selectedE.filter(c => isStationB(c)).length}
                  </span>
                </button>
              </div>

              {/* Selected Stations Grid */}
              {step4Series === 'A'
                ? renderSeriesAContent('E', toggleStationE)
                : renderSeriesBContent('E', toggleStationE)}

              {/* Discreet Custom Station Input Panel for E' Center */}
              <div className="p-3 bg-slate-950/80 border border-purple-400/30 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-purple-400" />
                    <span>Προσθήκη Έκτακτου / Ειδικού Σταθμού Ε' Κέντρου (π.χ. Ε 3-8, Α 1-9)</span>
                  </span>
                  <span className="text-[10px] text-slate-400">Πληκτρολογήστε κωδικό</span>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddCustomStation('E', customStationE);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="π.χ. Ε 3-8"
                    value={customStationE}
                    onChange={(e) => setCustomStationE(e.target.value.toUpperCase())}
                    className="flex-1 px-3 py-1.5 bg-slate-900 border border-white/20 rounded-xl text-xs font-mono font-bold text-white placeholder:text-slate-600 focus:outline-hidden focus:border-purple-400"
                  />
                  <button
                    type="submit"
                    disabled={!customStationE.trim()}
                    className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Προσθήκη</span>
                  </button>
                </form>

                {getCustomSelectedStations('E').length > 0 && (
                  <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10.5px] text-slate-400 mr-1">Έκτακτοι Σταθμοί Ε' Κέντρου:</span>
                    {getCustomSelectedStations('E').map(code => (
                      <span
                        key={code}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-400/40 text-purple-200 font-mono text-xs font-bold"
                      >
                        <span>{code}</span>
                        <button
                          type="button"
                          onClick={() => toggleStationE(code)}
                          className="text-purple-300 hover:text-red-300 p-0.5 hover:bg-red-500/20 rounded transition cursor-pointer"
                          title={`Αφαίρεση σταθμού ${code}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: DYNAMI TABLE (Screenshot 52) */}
          {activeStep === 5 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-indigo-300 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-400" />
                    <span>5. ΚΑΤΑΧΩΡΙΣΗ ΔΥΝΑΜΗΣ ΒΑΡΔΙΑΣ</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Ελέγξτε και καταχωρίστε τα αριθμητικά στοιχεία δύναμης της βάρδιας.
                  </p>
                </div>
              </div>

              {/* Exact Table from Screenshot 52 */}
              <div className="max-w-2xl mx-auto bg-slate-950/80 border-2 border-white/15 rounded-2xl shadow-2xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-blue-950/90 text-white font-black tracking-wider uppercase border-b-2 border-white/20">
                      <th className="py-3 px-4 font-sans text-sm">ΔΥΝΑΜΗ</th>
                      <th className="py-3 px-4 text-right w-44 font-sans text-sm">ΑΤΟΜΑ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 font-mono">
                    {/* 1. Parousa (Calculated) */}
                    <tr className="bg-blue-900/20 font-bold">
                      <td className="py-3 px-4 text-white font-sans flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-400" />
                        <span>1. Παρούσα</span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="px-3 py-1 rounded-xl bg-blue-600 text-white font-black text-base shadow-sm">
                          {calculatedParousa}
                        </span>
                      </td>
                    </tr>

                    {/* Se Tomeis (Editable) */}
                    <tr>
                      <td className="py-2.5 px-4 text-slate-300 pl-8 font-sans">
                        Σε τομείς
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <input
                          type="number"
                          value={force.seTomeis}
                          onChange={e => setForce({ ...force, seTomeis: Number(e.target.value) })}
                          className="w-24 px-2 py-1 text-right bg-slate-900 border border-blue-400/50 rounded-lg text-white font-black text-sm focus:border-blue-400 focus:outline-hidden"
                        />
                      </td>
                    </tr>

                    {/* Akinhtoi (Auto-calculated from Step 1) */}
                    <tr>
                      <td className="py-2.5 px-4 text-slate-300 pl-8 font-sans">
                        Ακίνητοι ({activeTargetsCount} στόχοι x 2)
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-200 border border-amber-400/30 font-black text-sm">
                          {akinhtoiForceCount}
                        </span>
                      </td>
                    </tr>

                    {/* Esoteriki Ypiresia (Auto-calculated) */}
                    <tr>
                      <td className="py-2.5 px-4 text-slate-300 pl-8 font-sans">
                        Εσωτερική υπηρεσία
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold text-sm">
                          {calculatedEsoteriki}
                        </span>
                      </td>
                    </tr>

                    {/* 2. Kolyomenoi (Editable) */}
                    <tr className="bg-amber-950/20">
                      <td className="py-3 px-4 text-amber-300 font-sans font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                        <span>2. Κωλυόμενοι</span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          value={force.kolyomenoi}
                          onChange={e => setForce({ ...force, kolyomenoi: Number(e.target.value) })}
                          className="w-24 px-2 py-1 text-right bg-slate-900 border-2 border-amber-500/80 rounded-lg text-amber-200 font-black text-base focus:border-amber-400 focus:outline-hidden"
                        />
                      </td>
                    </tr>

                    {/* 3. Yparxousa (Editable) */}
                    <tr className="bg-emerald-950/20">
                      <td className="py-3 px-4 text-emerald-300 font-sans font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>3. Υπάρχουσα</span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          value={force.yparxousa}
                          onChange={e => setForce({ ...force, yparxousa: Number(e.target.value) })}
                          className="w-24 px-2 py-1 text-right bg-slate-900 border-2 border-emerald-500/80 rounded-lg text-emerald-200 font-black text-base focus:border-emerald-400 focus:outline-hidden"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Navigation Footer matching Screenshots 51, 52, 53 */}
        <div className="bg-slate-950/90 border-t border-white/10 px-5 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl font-semibold border border-white/10 text-xs transition cursor-pointer"
            >
              Ακύρωση
            </button>

            {activeStep > 1 && (
              <button
                type="button"
                onClick={() => setActiveStep((activeStep - 1) as any)}
                className="flex items-center gap-1 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold border border-white/15 text-xs transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Προηγούμενο</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeStep === 1 && (
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-950/50 border border-blue-400/40 text-xs transition cursor-pointer"
              >
                <span>Επόμενο: Σταθμοί Α' Κέντρου</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {activeStep === 2 && (
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-950/50 border border-emerald-400/40 text-xs transition cursor-pointer"
              >
                <span>Επόμενο: Σταθμοί Β' Κέντρου</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {activeStep === 3 && (
              <button
                type="button"
                onClick={() => setActiveStep(4)}
                className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold shadow-lg shadow-purple-950/50 border border-purple-400/40 text-xs transition cursor-pointer"
              >
                <span>Επόμενο: Σταθμοί Ε' Κέντρου</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {activeStep === 4 && (
              <button
                type="button"
                onClick={() => setActiveStep(5)}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-950/50 border border-indigo-400/40 text-xs transition cursor-pointer"
              >
                <span>Επόμενο: Πίνακας Δύναμης</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {activeStep === 5 && (
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black shadow-lg shadow-emerald-950/60 border border-emerald-400/40 text-xs transition cursor-pointer animate-pulse"
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Ολοκλήρωση Καταχώρισης & Ενεργοποίηση</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
