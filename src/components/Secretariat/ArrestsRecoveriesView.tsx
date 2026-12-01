import React, { useState, useRef } from 'react';
import { useShift } from '../../context/ShiftContext';
import { PatrolPerformance, AutoforoArrestEntry, RecoveredVehicleEntry, ArresteePerson, ShiftForce } from '../../types';
import { isStationEqual, normalizeStationCode, getCurrentTime24, formatTo24Hour } from '../../utils/textUtils';
import {
  OFFENSE_CATEGORIES,
  DEFAULT_A_KENTRO,
  DEFAULT_B_KENTRO,
  DEFAULT_E_KENTRO,
  DEFAULT_AKINHTA,
  ALL_AVAILABLE_STATIONS,
  ALL_A_KENTRO_STATIONS,
  ALL_B_KENTRO_STATIONS,
  SPECIAL_A_STATIONS,
  OFFICIAL_AUTOFORO_CATEGORIES,
  detectAutoforoPerformanceCategory,
  formatAnalysisOffenseTitle,
  mergeOffenseReasonSegment,
} from '../../data/defaultData';
import { SecretarySignatureSVG } from '../Common/SecretarySignature';
import { SupervisorSignatureSVG } from '../Common/SupervisorSignature';
import { DepartmentSelector } from '../Common/DepartmentSelector';
import { TimeInput24 } from '../Common/TimeInput24';
import {
  AutoforoSpecializedFields,
  formatWeaponReason,
  formatDrugReason,
  formatRobberyReason,
  formatTheftReason,
} from '../Common/AutoforoSpecializedFields';
import {
  ShieldAlert,
  Car,
  FileText,
  Printer,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  TrendingUp,
  Table as TableIcon,
  Search,
  Check,
  Building,
  Clock,
  MapPin,
  Lock,
  Layers,
  FileSpreadsheet,
  X,
  UserPlus,
  Info,
  Sparkles,
  Calendar,
} from 'lucide-react';

function getDefaultPreviousDate(currentDateStr?: string): string {
  if (!currentDateStr) return '06/09';
  const parts = currentDateStr.split(/[\/-]/);
  if (parts.length >= 2) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parts.length >= 3 ? parseInt(parts[2], 10) : new Date().getFullYear();
    if (!isNaN(day) && !isNaN(month)) {
      const d = new Date(year, month - 1, day);
      d.setDate(d.getDate() - 1);
      const prevDay = String(d.getDate()).padStart(2, '0');
      const prevMonth = String(d.getMonth() + 1).padStart(2, '0');
      return `${prevDay}/${prevMonth}`;
    }
  }
  return '06/09';
}

export const ArrestsRecoveriesView: React.FC = () => {
  const { shift, updatePerformance, updateForce, addOrUpdateAutoforo, deleteAutoforo, addOrUpdateVehicle, deleteVehicle } = useShift();
  const printContainerRef = useRef<HTMLDivElement>(null);

  // Autoforo Modal State
  const [showAutoModal, setShowAutoModal] = useState(false);
  const [editingAuto, setEditingAuto] = useState<AutoforoArrestEntry | null>(null);
  const [appendOffenseIdx, setAppendOffenseIdx] = useState<number | null>(null);
  const [autoFormData, setAutoFormData] = useState<Partial<AutoforoArrestEntry>>({
    time: getCurrentTime24(),
    isPreviousShift: false,
    shiftDate: '',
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

  // Recovered Vehicle Modal State
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<RecoveredVehicleEntry | null>(null);
  const [vehicleFormData, setVehicleFormData] = useState<Partial<RecoveredVehicleEntry>>({
    time: getCurrentTime24(),
    isPreviousShift: false,
    shiftDate: '',
    stationCode: 'Α 1-1',
    locationAndDept: '',
    plateAndDetails: '',
    vehicleType: 'Ι.Χ.Ε.',
    recoveryMethod: 'ΑΝΕΥΡΕΘΕΝ',
  });

  // Group stations (filtered to truly registered ones, matching CentersPerformanceView)
  const aStations = (shift.stations?.aKentros || [])
    .filter(c => (typeof c === 'string' ? c.trim().length > 0 : Boolean(c)))
    .map(c => ({ code: typeof c === 'string' ? c.trim() : c, center: 'A' as const }));
  const bStations = (shift.stations?.bKentros || [])
    .filter(c => (typeof c === 'string' ? c.trim().length > 0 : Boolean(c)))
    .map(c => ({ code: typeof c === 'string' ? c.trim() : c, center: 'B' as const }));
  const eStations = (shift.stations?.eKentros || [])
    .filter(c => (typeof c === 'string' ? c.trim().length > 0 : Boolean(c)))
    .map(c => ({ code: typeof c === 'string' ? c.trim() : c, center: 'E' as const }));
  const akinhtaStations = (shift.stations?.akinhta || [])
    .filter(a => a && ((a.code && a.code.trim()) || (a.label && a.label.trim())))
    .map(a => ({
      code: (a.code && a.code.trim()) || 'ΑΚΙΝΗΤΟ',
      label: (a.label && a.label.trim()) || '',
      center: 'AKINHTA' as const,
    }));

  // Combined registered stations list
  const registeredStationsList: { code: string; center: 'A' | 'B' | 'E' | 'AKINHTA'; label?: string }[] = [
    ...aStations,
    ...bStations,
    ...eStations,
    ...akinhtaStations,
  ];

  // Fallback if empty and deduplicate by code
  const rawActiveStations = registeredStationsList.length > 0
    ? registeredStationsList
    : [
        ...DEFAULT_A_KENTRO.map(code => ({ code, center: 'A' as const })),
        ...DEFAULT_B_KENTRO.map(code => ({ code, center: 'B' as const })),
        ...DEFAULT_E_KENTRO.map(code => ({ code, center: 'E' as const })),
        ...DEFAULT_AKINHTA.map(a => ({ code: a.code, center: 'AKINHTA' as const, label: a.label })),
      ];

  const seenStationCodes = new Set<string>();
  const allActiveStations = rawActiveStations.filter(s => {
    const norm = normalizeStationCode(s.code || '');
    if (!norm || seenStationCodes.has(norm)) return false;
    seenStationCodes.add(norm);
    return true;
  });

  const getPastShiftsStations = (): string[] => {
    try {
      const listRaw = localStorage.getItem('astynomia_shifts_list_v2');
      if (!listRaw) return [];
      const list = JSON.parse(listRaw);
      if (!Array.isArray(list)) return [];
      const stations = new Set<string>();
      list.forEach((s: any) => {
        (s.stations?.aKentros || []).forEach((c: string) => c && typeof c === 'string' && stations.add(c.trim()));
        (s.stations?.bKentros || []).forEach((c: string) => c && typeof c === 'string' && stations.add(c.trim()));
        (s.stations?.eKentros || []).forEach((c: string) => c && typeof c === 'string' && stations.add(c.trim()));
        (s.stations?.akinhta || []).forEach((a: any) => a?.code && typeof a.code === 'string' && stations.add(a.code.trim()));
      });
      return Array.from(stations);
    } catch {
      return [];
    }
  };

  const pastShiftsStations = getPastShiftsStations();
  const allSelectableStationOptions = Array.from(
    new Set([
      ...allActiveStations.map(s => s.code),
      ...pastShiftsStations,
      ...ALL_AVAILABLE_STATIONS,
      ...SPECIAL_A_STATIONS,
    ])
  ).filter(Boolean);

  const getPerf = (code: string, center?: string): PatrolPerformance => {
    const direct = shift.performances[code];
    if (direct) return direct;
    const matchKey = Object.keys(shift.performances || {}).find(k => isStationEqual(k, code));
    if (matchKey && shift.performances[matchKey]) {
      return shift.performances[matchKey];
    }
    return {
      stationCode: code,
      center: (center === 'Β' || center === 'B' ? 'B' : center === 'Ε' || center === 'E' ? 'E' : center === 'ΑΚΙΝΗΤΑ' || center === 'AKINHTA' ? 'AKINHTA' : 'A') as any,
      crewNames: '',
      smataKentrou: 0,
      elegxoiOximaton: 0,
      elegxoiAtomonImedapoi: 0,
      elegxoiAtomonAllodapoi: 0,
      prosagogesImedapoi: 0,
      prosagogesAllodapoi: 0,
      minyseisGenika: 0,
      troxPointSystem: 0,
      troxLoipesKliseis: 0,
      troxStathmefseis: 0,
      troxMynyseisKOK: 0,
      syllipseisListia: 0,
      syllipseisArpagiTsantas: 0,
      syllipseisOpla: 0,
      syllipseisNarkotika: 0,
      syllipseisKlopesDiarrixeis: 0,
      syllipseisLoipaAdikimata: 0,
      anevreseisAftokinita: 0,
      anevreseisDikyKla: 0,
      submitted: false,
    };
  };

  const handleCellChange = (code: string, field: keyof PatrolPerformance, value: any) => {
    if (shift.isLocked) return;
    const current = getPerf(code);
    updatePerformance(code, {
      ...current,
      [field]: value,
    });
  };

  // Calculate totals for a station list (identical logic to CentersPerformanceView)
  const calcStationTotals = (stationList: { code: string; center: string }[]) => {
    return stationList.reduce(
      (acc, s) => {
        const p = getPerf(s.code, s.center);
        acc.smataKentrou += Number(p.smataKentrou) || 0;
        acc.elegxoiOximaton += Number(p.elegxoiOximaton) || 0;
        acc.elegxoiAtomonImedapoi += Number(p.elegxoiAtomonImedapoi) || 0;
        acc.elegxoiAtomonAllodapoi += Number(p.elegxoiAtomonAllodapoi) || 0;
        acc.prosagogesImedapoi += Number(p.prosagogesImedapoi) || 0;
        acc.prosagogesAllodapoi += Number(p.prosagogesAllodapoi) || 0;
        acc.minyseisGenika += Number(p.minyseisGenika) || 0;
        acc.troxPointSystem += Number(p.troxPointSystem) || 0;
        acc.troxLoipesKliseis += Number(p.troxLoipesKliseis) || 0;
        acc.troxStathmefseis += Number(p.troxStathmefseis) || 0;
        acc.troxMynyseisKOK += Number(p.troxMynyseisKOK) || 0;
        acc.syllipseisListia += Number(p.syllipseisListia) || 0;
        acc.syllipseisArpagiTsantas += Number(p.syllipseisArpagiTsantas) || 0;
        acc.syllipseisOpla += Number(p.syllipseisOpla) || 0;
        acc.syllipseisNarkotika += Number(p.syllipseisNarkotika) || 0;
        acc.syllipseisKlopesDiarrixeis += Number(p.syllipseisKlopesDiarrixeis) || 0;
        acc.syllipseisLoipaAdikimata += Number(p.syllipseisLoipaAdikimata) || 0;
        acc.anevreseisAftokinita += Number(p.anevreseisAftokinita) || 0;
        acc.anevreseisDikyKla += Number(p.anevreseisDikyKla) || 0;
        return acc;
      },
      {
        smataKentrou: 0,
        elegxoiOximaton: 0,
        elegxoiAtomonImedapoi: 0,
        elegxoiAtomonAllodapoi: 0,
        prosagogesImedapoi: 0,
        prosagogesAllodapoi: 0,
        minyseisGenika: 0,
        troxPointSystem: 0,
        troxLoipesKliseis: 0,
        troxStathmefseis: 0,
        troxMynyseisKOK: 0,
        syllipseisListia: 0,
        syllipseisArpagiTsantas: 0,
        syllipseisOpla: 0,
        syllipseisNarkotika: 0,
        syllipseisKlopesDiarrixeis: 0,
        syllipseisLoipaAdikimata: 0,
        anevreseisAftokinita: 0,
        anevreseisDikyKla: 0,
      }
    );
  };

  const totalsCenterA = calcStationTotals(aStations);
  const totalsCenterB = calcStationTotals(bStations);
  const totalsCenterE = calcStationTotals(eStations);
  const totalsAkinhta = calcStationTotals(akinhtaStations.map(a => ({ code: a.code, center: 'AKINHTA' })));

  // Grand Totals: strictly aggregated across all centers as in Centers Performance
  const grandTotals = {
    smataKentrou: totalsCenterA.smataKentrou + totalsCenterB.smataKentrou + totalsCenterE.smataKentrou + totalsAkinhta.smataKentrou,
    elegxoiOximaton: totalsCenterA.elegxoiOximaton + totalsCenterB.elegxoiOximaton + totalsCenterE.elegxoiOximaton + totalsAkinhta.elegxoiOximaton,
    elegxoiAtomonImedapoi: totalsCenterA.elegxoiAtomonImedapoi + totalsCenterB.elegxoiAtomonImedapoi + totalsCenterE.elegxoiAtomonImedapoi + totalsAkinhta.elegxoiAtomonImedapoi,
    elegxoiAtomonAllodapoi: totalsCenterA.elegxoiAtomonAllodapoi + totalsCenterB.elegxoiAtomonAllodapoi + totalsCenterE.elegxoiAtomonAllodapoi + totalsAkinhta.elegxoiAtomonAllodapoi,
    prosagogesImedapoi: totalsCenterA.prosagogesImedapoi + totalsCenterB.prosagogesImedapoi + totalsCenterE.prosagogesImedapoi + totalsAkinhta.prosagogesImedapoi,
    prosagogesAllodapoi: totalsCenterA.prosagogesAllodapoi + totalsCenterB.prosagogesAllodapoi + totalsCenterE.prosagogesAllodapoi + totalsAkinhta.prosagogesAllodapoi,
    minyseisGenika: totalsCenterA.minyseisGenika + totalsCenterB.minyseisGenika + totalsCenterE.minyseisGenika + totalsAkinhta.minyseisGenika,
    troxPointSystem: totalsCenterA.troxPointSystem + totalsCenterB.troxPointSystem + totalsCenterE.troxPointSystem + totalsAkinhta.troxPointSystem,
    troxLoipesKliseis: totalsCenterA.troxLoipesKliseis + totalsCenterB.troxLoipesKliseis + totalsCenterE.troxLoipesKliseis + totalsAkinhta.troxLoipesKliseis,
    troxStathmefseis: totalsCenterA.troxStathmefseis + totalsCenterB.troxStathmefseis + totalsCenterE.troxStathmefseis + totalsAkinhta.troxStathmefseis,
    troxMynyseisKOK: totalsCenterA.troxMynyseisKOK + totalsCenterB.troxMynyseisKOK + totalsCenterE.troxMynyseisKOK + totalsAkinhta.troxMynyseisKOK,
    syllipseisListia: totalsCenterA.syllipseisListia + totalsCenterB.syllipseisListia + totalsCenterE.syllipseisListia + totalsAkinhta.syllipseisListia,
    syllipseisArpagiTsantas: totalsCenterA.syllipseisArpagiTsantas + totalsCenterB.syllipseisArpagiTsantas + totalsCenterE.syllipseisArpagiTsantas + totalsAkinhta.syllipseisArpagiTsantas,
    syllipseisOpla: totalsCenterA.syllipseisOpla + totalsCenterB.syllipseisOpla + totalsCenterE.syllipseisOpla + totalsAkinhta.syllipseisOpla,
    syllipseisNarkotika: totalsCenterA.syllipseisNarkotika + totalsCenterB.syllipseisNarkotika + totalsCenterE.syllipseisNarkotika + totalsAkinhta.syllipseisNarkotika,
    syllipseisKlopesDiarrixeis: totalsCenterA.syllipseisKlopesDiarrixeis + totalsCenterB.syllipseisKlopesDiarrixeis + totalsCenterE.syllipseisKlopesDiarrixeis + totalsAkinhta.syllipseisKlopesDiarrixeis,
    syllipseisLoipaAdikimata: totalsCenterA.syllipseisLoipaAdikimata + totalsCenterB.syllipseisLoipaAdikimata + totalsCenterE.syllipseisLoipaAdikimata + totalsAkinhta.syllipseisLoipaAdikimata,
    anevreseisAftokinita: totalsCenterA.anevreseisAftokinita + totalsCenterB.anevreseisAftokinita + totalsCenterE.anevreseisAftokinita + totalsAkinhta.anevreseisAftokinita,
    anevreseisDikyKla: totalsCenterA.anevreseisDikyKla + totalsCenterB.anevreseisDikyKla + totalsCenterE.anevreseisDikyKla + totalsAkinhta.anevreseisDikyKla,
  };

  // Grand total calculations
  const totalElegxoiAtomon = grandTotals.elegxoiAtomonImedapoi + grandTotals.elegxoiAtomonAllodapoi;
  const totalProsagoges = grandTotals.prosagogesImedapoi + grandTotals.prosagogesAllodapoi;
  const totalSyllipseis =
    grandTotals.syllipseisListia +
    grandTotals.syllipseisArpagiTsantas +
    grandTotals.syllipseisOpla +
    grandTotals.syllipseisNarkotika +
    grandTotals.syllipseisKlopesDiarrixeis +
    grandTotals.syllipseisLoipaAdikimata;
  const totalAnevreseis = grandTotals.anevreseisAftokinita + grandTotals.anevreseisDikyKla;

  // Autofora list count for manager view
  const autoforaCountFromList = shift.autofora.reduce((sum, a) => sum + (a.arrestCount || 1), 0);

  // Recovered vehicles from list
  const carsFromVehiclesList = shift.recoveredVehicles.filter(v => v.vehicleType === 'Ι.Χ.Ε.' || v.vehicleType === 'Φ/Γ' || v.vehicleType === 'ΦΟΡΤΗΓΟ').length;
  const bikesFromVehiclesList = shift.recoveredVehicles.filter(v => v.vehicleType === 'Δ/Κ' || v.vehicleType === 'ΔΙΚΥΚΛΟ').length;

  // Shift Name Display - exclusively Α' ΑΛΛΑΓΗ
  const getShiftNameGreek = () => {
    return "Α'";
  };

  // Shift Change Label matching Prosagoges - exclusively Α' ΑΛΛΑΓΗΣ
  const getShiftChangeLabel = () => {
    return "Α' ΑΛΛΑΓΗΣ";
  };

  const shiftChangeLabel = getShiftChangeLabel();

  const handlePrintDocument = () => {
    window.print();
  };

  // Autoforo actions
  const openCreateAutoModal = () => {
    if (shift.isLocked) return;
    setEditingAuto(null);
    setAppendOffenseIdx(null);
    setAutoFormData({
      id: `auto-${Date.now()}`,
      orderNumber: shift.autofora.length + 1,
      time: getCurrentTime24(),
      isPreviousShift: false,
      shiftDate: '',
      stationCode: allActiveStations[0]?.code || 'Α 1-1',
      location: '',
      competentDepartment: '',
      offenseCategory: '',
      offenseTitle: '',
      arrestCount: 1,
      arrestees: [
        {
          fullName: '',
          lastName: '',
          firstName: '',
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
    setShowAutoModal(true);
  };

  const openEditAutoModal = (item: AutoforoArrestEntry) => {
    if (shift.isLocked) return;
    setEditingAuto(item);
    setAppendOffenseIdx(null);
    const isPrev = Boolean(item.isPreviousShift || (item.time && item.time.includes('/')));
    const shiftDateVal = item.shiftDate || (isPrev ? item.time : '');
    setAutoFormData({
      ...item,
      isPreviousShift: isPrev,
      shiftDate: shiftDateVal,
      time: isPrev ? shiftDateVal : formatTo24Hour(item.time),
      stationCode: (item.stationCode || 'Α 1-1').replace(/\/Α$/i, '').trim(),
      location: item.location || '',
      competentDepartment: item.competentDepartment || '',
      offenseCategory: item.offenseCategory || '',
      offenseTitle: item.offenseTitle || item.offenseCategory || '',
      arrestCount: item.arrestCount || 1,
      arrestees: item.arrestees && item.arrestees.length > 0 ? item.arrestees.map(a => {
        const parts = (a.fullName || '').trim().split(' ');
        const lName = a.lastName !== undefined ? a.lastName : parts[0] || '';
        const fName = a.firstName !== undefined ? a.firstName : parts.slice(1).join(' ') || '';
        return {
          fullName: a.fullName || '',
          lastName: lName,
          firstName: fName,
          fatherName: a.fatherName || '',
          birthYear: a.birthYear || '',
          birthPlace: a.birthPlace || '',
          nationality: a.nationality || '',
          detailsReason: a.detailsReason || '',
        };
      }) : [
        {
          fullName: '',
          lastName: '',
          firstName: '',
          fatherName: '',
          birthYear: '',
          birthPlace: '',
          nationality: '',
          detailsReason: '',
        },
      ],
    });
    setShowAutoModal(true);
  };

  const handleSaveAuto = async (e: React.FormEvent) => {
    e.preventDefault();
    const isPrevious = Boolean(autoFormData.isPreviousShift);
    if (!isPrevious && (!autoFormData.location?.trim() || !autoFormData.competentDepartment?.trim())) return;
    if (isPrevious && !autoFormData.stationCode?.trim()) return;

    const count = Math.max(1, autoFormData.arrestCount || 1);
    const rawCode = normalizeStationCode(autoFormData.stationCode || 'Α 1-1');
    const cleanCode = rawCode.replace(/\/Α$/i, '').trim();

    const shiftDateVal = (autoFormData.shiftDate || autoFormData.time || getDefaultPreviousDate(shift.date)).trim();
    const timeVal = isPrevious ? shiftDateVal : formatTo24Hour(autoFormData.time);

    // Generate summary offense and police text
    const greekLetters = ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π'];
    const offensesList = (autoFormData.arrestees || [])
      .map((a, i) => {
        if (!a.detailsReason?.trim()) return '';
        const letter = greekLetters[i] || `${i + 1}`;
        return count > 1 ? `${letter}) ${a.detailsReason.trim()}` : a.detailsReason.trim();
      })
      .filter(Boolean);
    const combinedOffense = offensesList.join(', ') || autoFormData.offenseTitle || autoFormData.offenseCategory || 'ΣΥΛΛΗΨΗ';

    let dispatchText = '';
    const p = autoFormData.arrestees?.[0];
    const hasArresteeNames = (autoFormData.arrestees || []).some(a => (a.fullName || a.lastName || a.firstName)?.trim());

    if (count === 1 && p && (p.fullName || p.lastName || p.firstName)?.trim()) {
      const pName = (p.fullName || `${p.lastName || ''} ${p.firstName || ''}`).trim().toUpperCase();
      const father = p.fatherName ? ` του ${p.fatherName.toUpperCase()}` : '';
      const gen = p.birthYear ? `, γεν. ${p.birthYear}` : '';
      const place = p.birthPlace ? ` στην ${p.birthPlace.toUpperCase()}` : '';
      const nat = p.nationality && p.nationality !== 'ΕΛΛΗΝΙΚΗ' ? ` (${p.nationality.toUpperCase()})` : '';
      const reason = p.detailsReason ? ` για ${p.detailsReason}` : '';
      const shiftPrefix = isPrevious ? `[ΠΡΟΗΓ. ΒΑΡΔΙΑΣ ${shiftDateVal}] ` : '';
      dispatchText = `${shiftPrefix}Ο σταθμός ${cleanCode} συνέλαβε τον ${pName} ${father}${gen}${place}${nat}${reason}.`;
    } else if (hasArresteeNames) {
      const shiftPrefix = isPrevious ? `[ΠΡΟΗΓ. ΒΑΡΔΙΑΣ ${shiftDateVal}] ` : '';
      dispatchText = `${shiftPrefix}Ο σταθμός ${cleanCode} συνέλαβε τους:\n`;
      autoFormData.arrestees!.forEach((person, idx) => {
        const pName = (person.fullName || `${person.lastName || ''} ${person.firstName || ''}`).trim().toUpperCase();
        const father = person.fatherName ? ` του ${person.fatherName.toUpperCase()}` : '';
        const gen = person.birthYear ? `, γεν. ${person.birthYear}` : '';
        const place = person.birthPlace ? ` στην ${person.birthPlace.toUpperCase()}` : '';
        const nat = person.nationality && person.nationality !== 'ΕΛΛΗΝΙΚΗ' ? ` (${person.nationality.toUpperCase()})` : '';
        const reason = person.detailsReason ? ` για ${person.detailsReason}` : '';
        dispatchText += `${idx + 1}) ${pName || 'ΣΥΛΛΗΦΘΕΙΣ'}, ${father}${gen}${place}${nat}${reason}.\n`;
      });
    } else {
      const shiftPrefix = isPrevious ? `[ΠΡΟΗΓ. ΒΑΡΔΙΑΣ ${shiftDateVal}] ` : '';
      const reason = combinedOffense ? ` για ${combinedOffense}` : '';
      dispatchText = `${shiftPrefix}Ο σταθμός ${cleanCode} ενήργησε ${count > 1 ? `${count} συλλήψεις` : 'σύλληψη'}${reason}.`;
    }

    const allReasonsText = (autoFormData.arrestees || [])
      .map(a => a.detailsReason || '')
      .filter(Boolean)
      .join(', ') || combinedOffense;

    const item: AutoforoArrestEntry = {
      id: editingAuto ? editingAuto.id : (autoFormData.id || `auto-${Date.now()}`),
      orderNumber: editingAuto ? editingAuto.orderNumber : (autoFormData.orderNumber || shift.autofora.length + 1),
      time: timeVal,
      isPreviousShift: isPrevious,
      shiftDate: isPrevious ? shiftDateVal : undefined,
      stationCode: cleanCode,
      location: (autoFormData.location || (isPrevious ? '-' : '')).toUpperCase(),
      competentDepartment: (autoFormData.competentDepartment || (isPrevious ? 'ΠΡΟΗΓΟΥΜΕΝΗ ΒΑΡΔΙΑ' : '')).trim(),
      offenseCategory: autoFormData.offenseCategory || detectAutoforoPerformanceCategory(allReasonsText).id,
      offenseTitle: combinedOffense || autoFormData.offenseTitle || autoFormData.offenseCategory || 'ΣΥΛΛΗΨΗ',
      arrestCount: count,
      arrestees: autoFormData.arrestees || [],
      dispatchText: dispatchText || autoFormData.dispatchText || '',
      status: editingAuto?.status || 'CONFIRMED',
      createdAt: editingAuto ? editingAuto.createdAt : (autoFormData.createdAt || new Date().toISOString()),
    };

    await addOrUpdateAutoforo(item);
    setShowAutoModal(false);
    setEditingAuto(null);
    setAppendOffenseIdx(null);
  };

  // Recovered Vehicle actions
  const openCreateVehicleModal = () => {
    if (shift.isLocked) return;
    setEditingVehicle(null);
    setVehicleFormData({
      id: `v-${Date.now()}`,
      time: getCurrentTime24(),
      isPreviousShift: false,
      shiftDate: '',
      stationCode: allActiveStations[0]?.code || 'Α 1-1',
      locationAndDept: '',
      plateAndDetails: '',
      vehicleType: 'Ι.Χ.Ε.',
      recoveryMethod: 'ΑΝΕΥΡΕΘΕΝ',
      createdAt: new Date().toISOString(),
    });
    setShowVehicleModal(true);
  };

  const openEditVehicleModal = (item: RecoveredVehicleEntry) => {
    if (shift.isLocked) return;
    setEditingVehicle(item);
    const isPrev = Boolean(item.isPreviousShift || (item.time && item.time.includes('/')));
    const shiftDateVal = item.shiftDate || (isPrev ? item.time : '');
    setVehicleFormData({
      ...item,
      isPreviousShift: isPrev,
      shiftDate: shiftDateVal,
      time: isPrev ? shiftDateVal : formatTo24Hour(item.time),
      locationAndDept: item.locationAndDept || '',
      plateAndDetails: item.plateAndDetails || '',
      vehicleType: item.vehicleType || 'Ι.Χ.Ε.',
      recoveryMethod: item.recoveryMethod || 'ΑΝΕΥΡΕΘΕΝ',
    });
    setShowVehicleModal(true);
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();

    const isPrevious = Boolean(vehicleFormData.isPreviousShift);
    const shiftDateVal = (vehicleFormData.shiftDate || vehicleFormData.time || getDefaultPreviousDate(shift.date)).trim();
    const timeVal = isPrevious ? shiftDateVal : formatTo24Hour(vehicleFormData.time);

    const item: RecoveredVehicleEntry = {
      id: editingVehicle ? editingVehicle.id : (vehicleFormData.id || `v-${Date.now()}`),
      time: timeVal,
      isPreviousShift: isPrevious,
      shiftDate: isPrevious ? shiftDateVal : undefined,
      stationCode: normalizeStationCode(vehicleFormData.stationCode || 'Α 1-1'),
      locationAndDept: vehicleFormData.locationAndDept?.trim() || (isPrevious ? 'ΠΡΟΗΓΟΥΜΕΝΗ ΒΑΡΔΙΑ' : 'ΥΠΗΡΕΣΙΑ'),
      plateAndDetails: vehicleFormData.plateAndDetails?.trim() || (isPrevious ? '-' : 'ΑΝΕΥ ΠΙΝΑΚΙΔΑΣ'),
      vehicleType: vehicleFormData.vehicleType || 'Ι.Χ.Ε.',
      recoveryMethod: vehicleFormData.recoveryMethod || 'ΑΝΕΥΡΕΘΕΝ',
      createdAt: editingVehicle ? editingVehicle.createdAt : (vehicleFormData.createdAt || new Date().toISOString()),
    };

    await addOrUpdateVehicle(item);
    setShowVehicleModal(false);
    setEditingVehicle(null);
  };

  // Flatten and group autofora by nationality and offense for the official analysis table
  interface AutoforoAnalysisRow {
    rowKey: string;
    time: string;
    isPreviousShift?: boolean;
    shiftDate?: string;
    stationCode: string;
    competentDepartment: string;
    arrestCount: number;
    nationality: string;
    offenseTitle: string;
    originalItem: AutoforoArrestEntry;
  }

  const flattenedAutoforaRows: AutoforoAnalysisRow[] = [];
  shift.autofora.forEach((item) => {
    const cleanCode = (item.stationCode || '').replace(/\/Α$/i, '').trim();
    const isPrev = Boolean(item.isPreviousShift || (item.time && item.time.includes('/')));
    const displayTime = isPrev ? (item.shiftDate || item.time || '') : (item.time || '');

    if (item.arrestees && item.arrestees.length > 0) {
      // Group arrestees by nationality and offense
      const groups: { [key: string]: { count: number; nationality: string; offense: string } } = {};
      item.arrestees.forEach((person) => {
        const nat = (person.nationality || 'ΕΛΛΗΝΙΚΗ').trim().toUpperCase() || 'ΕΛΛΗΝΙΚΗ';
        const rawOffense = (person.detailsReason || item.offenseTitle || item.offenseCategory || 'ΚΛΟΠΗ').trim();
        const offense = formatAnalysisOffenseTitle(rawOffense, item.offenseCategory);
        const key = `${nat}___${offense}`;
        if (!groups[key]) {
          groups[key] = { count: 0, nationality: nat, offense };
        }
        groups[key].count += 1;
      });

      Object.values(groups).forEach((grp, gIdx) => {
        flattenedAutoforaRows.push({
          rowKey: `${item.id}-g-${gIdx}`,
          time: displayTime,
          isPreviousShift: isPrev,
          shiftDate: item.shiftDate || (isPrev ? displayTime : undefined),
          stationCode: cleanCode,
          competentDepartment: item.competentDepartment || '',
          arrestCount: grp.count,
          nationality: grp.nationality,
          offenseTitle: grp.offense,
          originalItem: item,
        });
      });
    } else {
      const rawOffense = item.offenseTitle || item.offenseCategory || '';
      flattenedAutoforaRows.push({
        rowKey: item.id,
        time: displayTime,
        isPreviousShift: isPrev,
        shiftDate: item.shiftDate || (isPrev ? displayTime : undefined),
        stationCode: cleanCode,
        competentDepartment: item.competentDepartment || '',
        arrestCount: item.arrestCount || 1,
        nationality: 'ΕΛΛΗΝΙΚΗ',
        offenseTitle: formatAnalysisOffenseTitle(rawOffense, item.offenseCategory),
        originalItem: item,
      });
    }
  });

  // Rows padding for official page 2 tables
  const autoforaRowsCount = Math.max(12, flattenedAutoforaRows.length);
  const autoforaDisplayRows = Array.from({ length: autoforaRowsCount }, (_, i) => flattenedAutoforaRows[i] || null);

  const vehiclesRowsCount = Math.max(8, shift.recoveredVehicles.length);
  const vehiclesDisplayRows = Array.from({ length: vehiclesRowsCount }, (_, i) => shift.recoveredVehicles[i] || null);

  return (
    <div className="space-y-4">
      {/* Print Styles */}
      <style>{`
        #official-arrests-document table,
        #official-arrests-document th,
        #official-arrests-document td,
        .arrests-page-2 table,
        .arrests-page-2 th,
        .arrests-page-2 td {
          border: 1px solid #000000 !important;
          border-color: #000000 !important;
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 4mm 5mm;
          }
          html, body {
            background-color: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          #official-arrests-document, #official-arrests-document * {
            visibility: visible !important;
          }
          #official-arrests-document table,
          #official-arrests-document th,
          #official-arrests-document td,
          .arrests-page-2 table,
          .arrests-page-2 th,
          .arrests-page-2 td {
            border: 1px solid #000000 !important;
            border-color: #000000 !important;
          }
          .no-print, .print\\:hidden, button {
            display: none !important;
            visibility: hidden !important;
          }
          #official-arrests-document {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }
          .arrests-page-1 {
            page-break-before: avoid !important;
            break-before: avoid !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
            width: 100% !important;
            max-width: 100% !important;
            padding: 2mm 4mm !important;
            margin: 0 !important;
            box-sizing: border-box !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }
          .arrests-page-2 {
            page-break-before: avoid !important;
            break-before: avoid !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
            width: 100% !important;
            max-width: 100% !important;
            padding: 2mm 4mm !important;
            margin: 0 !important;
            box-sizing: border-box !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }
        }
      `}</style>

      {/* Top Banner & Sub-Navigation */}
      <div className="bg-slate-900/95 backdrop-blur-xl p-3.5 sm:p-4 rounded-3xl border border-white/10 shadow-2xl flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shadow-md shrink-0">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              ΕΓΓΡΑΦΟ ΣΥΛΛΗΨΕΩΝ - ΑΝΕΥΡΕΣΕΩΝ (ΠΙΝΑΚΑΣ ΑΠΟΔΟΣΗΣ)
            </h2>
            <p className="text-xs text-slate-400">
              Πλήρες 2σέλιδο επίσημο έντυπο απόδοσης, ανάλυσης αυτοφώρων και ανευρεθέντων οχημάτων
            </p>
          </div>
        </div>

        {/* Action Button: Print Only */}
        <button
          onClick={handlePrintDocument}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold transition shadow-lg shadow-emerald-950/60 border border-emerald-400/40 cursor-pointer text-xs active:scale-95"
        >
          <Printer className="w-4 h-4" />
          <span>Εκτύπωση Εγγράφου</span>
        </button>
      </div>

      {/* OFFICIAL 2-PAGE DOCUMENT VIEW */}
      <div className="space-y-6" ref={printContainerRef}>
        {/* Printable Container Styling Container */}
        <div id="official-arrests-document" className="official-arrests-document space-y-8 print:space-y-0">
          {/* PAGE 1: ΠΙΝΑΚΑΣ ΑΠΟΔΟΣΗΣ-ΔΡΑΣΤΗΡΙΟΤΗΤΑΣ */}
            <div id="arrests-page-1" className="bg-white text-black p-8 rounded-2xl shadow-2xl max-w-4xl mx-auto print:max-w-none print:shadow-none print:rounded-none print:p-6 print:m-0 arrests-page-1">
              {/* Header Box */}
              <div className="flex justify-between items-start mb-4 pb-2 border-b-2 border-black">
                <div className="text-left font-bold text-[12px] leading-snug">
                  <div>Δ/ΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ</div>
                  <div>ΓΡΑΜΜΑΤΕΙΑ {getShiftNameGreek()} ΑΛΛΑΓΗΣ ΠΕΡΙΠΟΛΙΚΩΝ</div>
                  <div className="font-extrabold tracking-wide mt-0.5">ΠΙΝΑΚΑΣ ΑΠΟΔΟΣΗΣ-ΔΡΑΣΤΗΡΙΟΤΗΤΑΣ</div>
                </div>

                <div className="text-right font-bold text-[12px] leading-snug">
                  <div>
                    ΗΜΕΡΟΜΗΝΙΑ: <span className="font-mono font-black">{shift.date}</span>
                  </div>
                  <div>
                    ΩΡΑΡΙΟ: <span className="font-mono">{shift.timeRange}</span>
                  </div>
                </div>
              </div>

              {/* Main Official Table on Page 1 */}
              <table className="w-full border-collapse border border-black text-[12px] font-sans">
                <tbody>
                  {/* SECTION 1: ΔΥΝΑΜΗ */}
                  <tr>
                    <td
                      colSpan={4}
                      className="border border-black bg-[#99ccff] font-bold text-center py-1 text-[13px] align-middle"
                    >
                      ΔΥΝΑΜΗ
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center font-bold text-[12px] align-middle">
                      1. Παρούσα
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] bg-white align-middle">
                      {shift.force?.parousa ?? Math.max(0, (shift.force?.yparxousa || 0) - (shift.force?.kolyomenoi || 0))}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center bg-[#fcf8e3] text-[11.5px] align-middle">
                      Σε τομείς
                    </td>
                    <td className="border border-black p-1 text-center font-mono bg-[#fcf8e3] align-middle">
                      {shift.force?.seTomeis ?? 0}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[11.5px] align-middle">
                      Ακίνητοι
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {shift.force?.akinhtoi ?? 0}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[11.5px] align-middle">
                      Εσωτερική υπηρεσία
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {shift.force?.esoterikiYpiresia ?? 0}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center font-bold text-[12px] align-middle">
                      2. Κωλυόμενοι
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle">
                      {shift.force?.kolyomenoi ?? 0}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center font-bold text-[12px] align-middle">
                      3. Υπάρχουσα
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle">
                      {shift.force?.yparxousa ?? 0}
                    </td>
                  </tr>

                  {/* SECTION 2: ΣΗΜΑΤΑ Κ.Α.Δ. */}
                  <tr>
                    <td colSpan={3} className="border border-black bg-[#99ccff] font-bold text-center py-1 text-[12.5px] align-middle">
                      ΣΗΜΑΤΑ Κ.Α.Δ.
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle">
                      {grandTotals.smataKentrou}
                    </td>
                  </tr>

                  {/* SECTION 3: ΕΛΕΓΧΟΙ */}
                  <tr>
                    <td
                      colSpan={4}
                      className="border border-black bg-[#99ccff] font-bold text-center py-1 text-[13px] align-middle"
                    >
                      ΕΛΕΓΧΟΙ
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center font-bold text-[12px] align-middle">
                      ΟΧΗΜΑΤΩΝ
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle">
                      {grandTotals.elegxoiOximaton}
                    </td>
                  </tr>
                  <tr>
                    <td
                      rowSpan={2}
                      className="border border-black p-1 text-center font-bold text-[12px] align-middle w-[25%]"
                    >
                      Ατόμων
                    </td>
                    <td
                      rowSpan={2}
                      className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle w-[15%]"
                    >
                      {totalElegxoiAtomon}
                    </td>
                    <td className="border border-black p-1 text-center text-[12px] align-middle w-[35%]">
                      Ημεδαποί
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle w-[25%]">
                      {grandTotals.elegxoiAtomonImedapoi}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-black p-1 text-center text-[12px] align-middle">
                      Αλλοδαποί
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle">
                      {grandTotals.elegxoiAtomonAllodapoi}
                    </td>
                  </tr>

                  {/* SECTION 4: ΠΡΟΣΑΓΩΓΕΣ */}
                  <tr>
                    <td
                      colSpan={4}
                      className="border border-black bg-[#99ccff] font-bold text-center py-1 text-[13px] align-middle"
                    >
                      ΠΡΟΣΑΓΩΓΕΣ
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Ημεδαπών
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle">
                      {grandTotals.prosagogesImedapoi}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Αλλοδαπών
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle">
                      {grandTotals.prosagogesAllodapoi}
                    </td>
                  </tr>

                  {/* SECTION 5: ΜΗΝΥΣΕΙΣ ΓΕΝΙΚΑ */}
                  <tr>
                    <td colSpan={3} className="border border-black bg-[#99ccff] font-bold text-center py-1 text-[12.5px] align-middle">
                      ΜΗΝΥΣΕΙΣ ΓΕΝΙΚΑ
                    </td>
                    <td className="border border-black p-1 text-center font-bold font-mono text-[13px] align-middle">
                      {grandTotals.minyseisGenika}
                    </td>
                  </tr>

                  {/* SECTION 6: ΠΑΡΑΒΑΣΕΙΣ Κ.Ο.Κ. */}
                  <tr>
                    <td
                      colSpan={4}
                      className="border border-black bg-[#99ccff] font-bold text-center py-1 text-[13px] align-middle"
                    >
                      ΠΑΡΑΒΑΣΕΙΣ Κ.Ο.Κ.
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Κλήσεις Σ.Ε.Σ.Ο. (POINT SYSTEM)
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.troxPointSystem}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Λοιπές Κλήσεις
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.troxLoipesKliseis}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Κλήσεις για στάθμευση
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.troxStathmefseis}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Μηνύσεις Κ.Ο.Κ.
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.troxMynyseisKOK}
                    </td>
                  </tr>

                  {/* SECTION 7: ΑΥΤΟΦΩΡΑ-ΣΥΛΛΗΨΕΙΣ */}
                  <tr>
                    <td
                      colSpan={4}
                      className="border border-black bg-[#99ccff] font-bold text-center py-1 text-[12.5px] align-middle"
                    >
                      ΑΥΤΟΦΩΡΑ-ΣΥΛΛΗΨΕΙΣ (ΑΡΙΘΜΗΤΙΚΑ ΟΙ ΣΥΛΛΗΦΘΕΝΤΕΣ)
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Για ληστεία
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.syllipseisListia}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Για αρπαγή τσάντας
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.syllipseisArpagiTsantas}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Για κατοχή όπλων κ.τ.λ.π.
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.syllipseisOpla}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Για κατοχή ναρκωτικών
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.syllipseisNarkotika}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Για κλοπές-διαρρήξεις
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.syllipseisKlopesDiarrixeis}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Για λοιπά αυτόφωρα
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.syllipseisLoipaAdikimata}
                    </td>
                  </tr>

                  {/* SECTION 8: ΑΝΕΥΡΕΣΕΙΣ */}
                  <tr>
                    <td
                      colSpan={4}
                      className="border border-black bg-[#99ccff] font-bold text-center py-1 text-[13px] align-middle"
                    >
                      ΑΝΕΥΡΕΣΕΙΣ
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Αυτοκινήτων/Ι.Χ.Φ.
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.anevreseisAftokinita}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="border border-black p-1 text-center text-[12px] align-middle">
                      Δικύκλων
                    </td>
                    <td className="border border-black p-1 text-center font-mono align-middle">
                      {grandTotals.anevreseisDikyKla}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* PAGE 2: ΑΝΑΛΥΣΗ ΑΥΤΟΦΩΡΩΝ & ΑΝΑΛΥΣΗ ΑΝΕΥΡΕΘΕΝΤΩΝ ΟΧΗΜΑΤΩΝ */}
            <div id="arrests-page-2" className="bg-white text-black p-8 rounded-2xl shadow-2xl max-w-4xl mx-auto print:max-w-none print:shadow-none print:rounded-none print:p-6 print:m-0 arrests-page-2">
              {/* TABLE 1: ΑΝΑΛΥΣΗ ΑΥΤΟΦΩΡΩΝ-ΣΥΛΛΗΨΕΩΝ */}
              <div className="mb-6">
                <table className="w-full border-collapse border border-black text-[11px] font-sans">
                  <thead>
                    <tr>
                      <th
                        colSpan={6}
                        className="border border-black bg-[#f0f0f0] font-black text-center py-1.5 text-[13px] tracking-wide relative"
                      >
                        <span>ΑΝΑΛΥΣΗ ΑΥΤΟΦΩΡΩΝ-ΣΥΛΛΗΨΕΩΝ</span>
                        {!shift.isLocked && (
                          <button
                            type="button"
                            onClick={openCreateAutoModal}
                            className="print:hidden absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition shadow cursor-pointer"
                            title="Προσθήκη νέου αυτοφώρου"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Προσθήκη</span>
                          </button>
                        )}
                      </th>
                    </tr>
                    <tr className="text-center font-bold bg-white text-[11px]">
                      <th className="border border-black p-1 w-[8%]" rowSpan={2}>
                        ΩΡΑ
                      </th>
                      <th className="border border-black p-1 w-[14%]" rowSpan={2}>
                        ΚΩΔΙΚΟΣ<br />ΠΕΡ/ΚΟΥ
                      </th>
                      <th className="border border-black p-1 w-[20%]" rowSpan={2}>
                        Α.Τ. - Τ.Α. - Τ.Τ.
                      </th>
                      <th className="border border-black p-1" colSpan={2}>
                        ΣΥΛΛΗΦΘΕΝΤΕΣ
                      </th>
                      <th className="border border-black p-1 w-[33%]" rowSpan={2}>
                        ΑΙΤΙΑ - ΣΥΛΛΗΨΗΣ ΑΥΤΟΦΩΡΟΥ
                      </th>
                    </tr>
                    <tr className="text-center font-bold bg-white text-[10px]">
                      <th className="border border-black p-1 w-[9%]">ΑΡΙΘΜΟΣ</th>
                      <th className="border border-black p-1 w-[16%]">ΕΘΝΙΚΟΤΗΤΑ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {autoforaDisplayRows.map((row, idx) => {
                      if (row) {
                        const isPrev = Boolean(row.isPreviousShift || row.originalItem?.isPreviousShift);
                        const prevBgStyle: React.CSSProperties | undefined = isPrev
                          ? {
                              backgroundColor: '#cceeff',
                              border: '1px solid #000000',
                              outline: '1px solid #000000',
                              WebkitPrintColorAdjust: 'exact',
                              printColorAdjust: 'exact',
                            }
                          : undefined;

                        return (
                          <tr
                            key={`auto-row-${row.rowKey || idx}`}
                            onClick={() => !shift.isLocked && openEditAutoModal(row.originalItem)}
                            style={prevBgStyle}
                            className={`h-6 text-[11px] group transition relative select-text border border-black ${
                              isPrev ? 'bg-[#cceeff]' : ''
                            } ${
                              !shift.isLocked ? 'cursor-pointer hover:bg-amber-100/70' : ''
                            }`}
                            title={!shift.isLocked ? (isPrev ? 'Αυτοφώρο προηγούμενης βάρδιας (κλικ για επεξεργασία)' : 'Κάντε κλικ για επεξεργασία σύλληψης') : undefined}
                          >
                            <td
                              style={isPrev ? { backgroundColor: '#bfe6ff', border: '1px solid #000000', outline: '1px solid #000000', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } : undefined}
                              className={`border border-black px-1 text-center font-mono align-middle ${
                                isPrev ? 'font-bold text-sky-950 bg-[#bfe6ff]' : ''
                              }`}
                            >
                              {isPrev ? (row.shiftDate || row.time) : (row.time || '')}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1 text-center font-bold align-middle">
                              {row.stationCode || ''}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1 text-center align-middle">
                              {row.competentDepartment || ''}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1 text-center font-mono font-bold align-middle">
                              {row.arrestCount || 1}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1 text-center text-[10px] align-middle">
                              {row.nationality}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1 py-0.5 text-center text-[10px] leading-tight align-middle relative">
                              <div className="flex items-center justify-center gap-1">
                                <span className="break-words">{row.offenseTitle || ''}</span>
                                {!shift.isLocked && (
                                  <div className="print:hidden opacity-0 group-hover:opacity-100 transition-opacity absolute right-1 flex items-center gap-1 shrink-0 bg-white/90 rounded px-0.5">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openEditAutoModal(row.originalItem);
                                      }}
                                      title="Επεξεργασία Σύλληψης"
                                      className="p-1 bg-slate-100 hover:bg-amber-500 hover:text-white text-slate-700 rounded transition cursor-pointer"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async (e) => {
                                        e.stopPropagation();
                                        e.preventDefault();
                                        await deleteAutoforo(row.originalItem.id);
                                      }}
                                      title="Διαγραφή Σύλληψης"
                                      className="p-1 bg-red-50 hover:bg-red-600 hover:text-white text-red-700 rounded transition cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      }

                      return (
                        <tr
                          key={`auto-empty-${idx}`}
                          onClick={!shift.isLocked ? openCreateAutoModal : undefined}
                          className={`h-6 text-[11px] ${!shift.isLocked ? 'hover:bg-slate-50 cursor-pointer' : ''}`}
                          title={!shift.isLocked ? 'Κάντε κλικ για προσθήκη σύλληψης' : undefined}
                        >
                          <td className="border border-black px-1 text-center font-mono align-middle">&nbsp;</td>
                          <td className="border border-black px-1 text-center font-bold align-middle">&nbsp;</td>
                          <td className="border border-black px-1 text-center align-middle">&nbsp;</td>
                          <td className="border border-black px-1 text-center font-mono font-bold align-middle">&nbsp;</td>
                          <td className="border border-black px-1 text-center text-[10px] align-middle">&nbsp;</td>
                          <td className="border border-black px-1 text-center text-[10.5px] align-middle">&nbsp;</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* TABLE 2: ΑΝΑΛΥΣΗ ΑΝΕΥΡΕΘΕΝΤΩΝ ΚΛΕΜΜΕΝΩΝ ΟΧΗΜΑΤΩΝ */}
              <div className="mb-8">
                <table className="w-full border-collapse border border-black text-[11px] font-sans">
                  <thead>
                    <tr>
                      <th
                        colSpan={6}
                        className="border border-black bg-[#f0f0f0] font-black text-center py-1.5 text-[13px] tracking-wide relative"
                      >
                        <span>ΑΝΑΛΥΣΗ ΑΝΕΥΡΕΘΕΝΤΩΝ ΚΛΕΜΜΕΝΩΝ ΟΧΗΜΑΤΩΝ</span>
                        {!shift.isLocked && (
                          <button
                            type="button"
                            onClick={openCreateVehicleModal}
                            className="print:hidden absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition shadow cursor-pointer"
                            title="Προσθήκη νέας ανεύρεσης οχήματος"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Προσθήκη</span>
                          </button>
                        )}
                      </th>
                    </tr>
                    <tr className="text-center font-bold bg-white text-[11px]">
                      <th className="border border-black p-1 w-[8%]">ΩΡΑ / ΗΜΕΡ.</th>
                      <th className="border border-black p-1 w-[12%]">
                        ΚΩΔΙΚΟΣ<br />ΠΕΡ/ΚΟΥ
                      </th>
                      <th className="border border-black p-1 w-[26%]">ΟΔΟΣ - ΑΡΜΟΔΙΟ ΤΜΗΜΑ</th>
                      <th className="border border-black p-1 w-[20%]">ΣΤΟΙΧΕΙΑ ΚΥΚΛΟΦΟΡΙΑΣ</th>
                      <th className="border border-black p-1 w-[17%]">ΤΥΠΟΣ ΟΧΗΜΑΤΟΣ</th>
                      <th className="border border-black p-1 w-[17%]">ΤΡΟΠΟΣ ΑΝΕΥΡΕΣΗΣ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehiclesDisplayRows.map((v, idx) => {
                      if (v) {
                        const isPrev = Boolean(v.isPreviousShift || (v.time && v.time.includes('/')));
                        const prevBgStyle: React.CSSProperties | undefined = isPrev
                          ? {
                              backgroundColor: '#cceeff',
                              border: '1px solid #000000',
                              outline: '1px solid #000000',
                              WebkitPrintColorAdjust: 'exact',
                              printColorAdjust: 'exact',
                            }
                          : undefined;

                        const isCar = v.vehicleType === 'ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ., Φ.' || v.vehicleType === 'ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ.Φ.' || v.vehicleType === 'Ι.Χ.Ε.' || v.vehicleType === 'Φ/Γ' || v.vehicleType === 'ΦΟΡΤΗΓΟ' || (v.vehicleType || '').includes('ΑΥΤΟΚΙΝΗΤΟ');
                        const isBike = v.vehicleType === 'Δ/Κ' || v.vehicleType === 'ΔΙΚΥΚΛΟ';

                        const isPatrol = v.recoveryMethod === 'ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ' || v.recoveryMethod === 'ΑΝΕΥΡΕΘΕΝ' || v.recoveryMethod === 'ΑΥΤΟΤΕΛΩΣ' || v.recoveryMethod === 'ΚΛΑΠΕΝ' || !v.recoveryMethod;
                        const isSignal = v.recoveryMethod === 'ΣΗΜΑ Κ.Α.Δ.' || v.recoveryMethod === 'ΚΑΤΟΠΙΝ ΣΗΜΑΤΟΣ' || (v.recoveryMethod || '').includes('ΣΗΜΑ');
                        const isPursuit = v.recoveryMethod === 'ΚΑΤΑΔΙΩΞΗ' || v.recoveryMethod === 'ΜΕ ΣΥΛΛΗΨΗ' || v.recoveryMethod === 'ΚΑΤΑΣΧΕΘΕΝ' || (v.recoveryMethod || '').includes('ΚΑΤΑΔΙΩΞ');

                        return (
                          <tr
                            key={`veh-row-${v.id || idx}`}
                            onClick={() => !shift.isLocked && openEditVehicleModal(v)}
                            style={prevBgStyle}
                            className={`h-10 text-[10.5px] group transition relative select-text border border-black ${
                              isPrev ? 'bg-[#cceeff]' : ''
                            } ${
                              !shift.isLocked ? 'cursor-pointer hover:bg-blue-100/70' : ''
                            }`}
                            title={!shift.isLocked ? (isPrev ? 'Ανεύρεση προηγούμενης βάρδιας (κλικ για επεξεργασία)' : 'Κάντε κλικ για επεξεργασία ανεύρεσης') : undefined}
                          >
                            <td
                              style={isPrev ? { backgroundColor: '#bfe6ff', border: '1px solid #000000', outline: '1px solid #000000', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } : undefined}
                              className={`border border-black px-1 text-center font-mono align-middle ${
                                isPrev ? 'font-bold text-sky-950 bg-[#bfe6ff]' : ''
                              }`}
                            >
                              {isPrev ? (v.shiftDate || v.time) : (v.time || '')}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1 text-center font-bold align-middle">
                              {v.stationCode || ''}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1 text-center align-middle">
                              {v.locationAndDept || ''}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1 text-center font-mono font-bold text-[10px] align-middle">
                              {v.plateAndDetails || ''}
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1.5 py-0.5 text-center text-[9px] leading-tight align-middle">
                              <div className="inline-block text-left">
                                <div className="flex items-center gap-1.5">
                                  <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]">
                                    {isCar ? '✓' : ''}
                                  </span>
                                  <span>ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ., Φ.</span>
                                </div>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]">
                                    {isBike ? '✓' : ''}
                                  </span>
                                  <span>ΔΙΚΥΚΛΟ</span>
                                </div>
                              </div>
                            </td>
                            <td style={prevBgStyle} className="border border-black px-1.5 py-0.5 text-center text-[9px] leading-tight align-middle relative">
                              <div className="flex items-center justify-center gap-1">
                                <div className="inline-block text-left">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]">
                                      {isPatrol ? '✓' : ''}
                                    </span>
                                    <span>ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]">
                                      {isSignal ? '✓' : ''}
                                    </span>
                                    <span>ΣΗΜΑ Κ.Α.Δ.</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]">
                                      {isPursuit ? '✓' : ''}
                                    </span>
                                    <span>ΚΑΤΑΔΙΩΞΗ</span>
                                  </div>
                                </div>

                                {!shift.isLocked && (
                                  <div className="print:hidden absolute right-1 flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openEditVehicleModal(v);
                                      }}
                                      title="Επεξεργασία Ανεύρεσης"
                                      className="p-1 bg-slate-100 hover:bg-blue-500 hover:text-white text-slate-700 rounded transition cursor-pointer"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async (e) => {
                                        e.stopPropagation();
                                        e.preventDefault();
                                        await deleteVehicle(v.id);
                                      }}
                                      title="Διαγραφή Ανεύρεσης"
                                      className="p-1 bg-red-50 hover:bg-red-600 hover:text-white text-red-700 rounded transition cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      }

                      return (
                        <tr
                          key={`veh-empty-${idx}`}
                          onClick={!shift.isLocked ? openCreateVehicleModal : undefined}
                          className={`h-10 text-[10.5px] ${!shift.isLocked ? 'hover:bg-slate-50 cursor-pointer' : ''}`}
                          title={!shift.isLocked ? 'Κάντε κλικ για προσθήκη ανευρεθέντος οχήματος' : undefined}
                        >
                          <td className="border border-black px-1 text-center font-mono align-middle">&nbsp;</td>
                          <td className="border border-black px-1 text-center font-bold align-middle">&nbsp;</td>
                          <td className="border border-black px-1 text-center align-middle">&nbsp;</td>
                          <td className="border border-black px-1 text-center font-mono font-bold text-[10px] align-middle">&nbsp;</td>
                          <td className="border border-black px-1.5 py-0.5 text-center text-[9px] leading-tight align-middle">
                            <div className="inline-block text-left">
                              <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]"></span>
                                <span>ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ., Φ.</span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]"></span>
                                <span>ΔΙΚΥΚΛΟ</span>
                              </div>
                            </div>
                          </td>
                          <td className="border border-black px-1.5 py-0.5 text-center text-[9px] leading-tight align-middle">
                            <div className="inline-block text-left">
                              <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]"></span>
                                <span>ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ</span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]"></span>
                                <span>ΣΗΜΑ Κ.Α.Δ.</span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-2.5 h-2.5 border border-black inline-flex items-center justify-center font-bold text-[8px]"></span>
                                <span>ΚΑΤΑΔΙΩΞΗ</span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Footer Signatures Area matching Prosagoges */}
              <div
                id="syllipseis-signatures-block"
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
        </div>

      {/* AUTOFORO MODAL (Matching Patrol Portal UI) */}
      {showAutoModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-fadeIn">
          <div className="bg-slate-900 border-t sm:border border-white/20 rounded-t-3xl sm:rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[85vh] animate-slideUp">
            {/* Mobile Drag Handle */}
            <div className="w-12 h-1.5 bg-white/25 rounded-full mx-auto my-2.5 sm:hidden shrink-0" />

            <div className="bg-red-950/80 text-white px-5 py-3.5 flex items-center justify-between border-b border-white/10 shrink-0">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2 text-white">
                <ShieldAlert className="w-5 h-5 text-red-400" />
                {editingAuto ? 'Επεξεργασία Αυτοφώρου' : 'Καταγραφή Αυτοφώρου'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingAuto(null);
                  setShowAutoModal(false);
                }}
                className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-white rounded-xl hover:bg-white/10 font-bold transition text-lg active:scale-95 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAuto} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm overflow-y-auto flex-1 overscroll-contain">
                {/* Previous Shift Toggle */}
                <div className="p-3 bg-sky-950/40 border border-sky-500/30 rounded-2xl flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(autoFormData.isPreviousShift)}
                      onChange={e => {
                        const checked = e.target.checked;
                        const defaultPrevDate = getDefaultPreviousDate(shift.date);
                        setAutoFormData(prev => ({
                          ...prev,
                          isPreviousShift: checked,
                          shiftDate: checked ? (prev.shiftDate || defaultPrevDate) : '',
                          time: checked ? (prev.shiftDate || defaultPrevDate) : getCurrentTime24(),
                        }));
                      }}
                      className="w-4 h-4 rounded border-sky-400 text-sky-600 focus:ring-sky-500 cursor-pointer accent-sky-500"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs sm:text-sm font-bold text-sky-200 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-sky-400" />
                        Καταγραφή Προηγούμενης Βάρδιας
                      </span>
                      <span className="text-[11px] text-sky-300/70">
                        Εμφάνιση ημερομηνίας (π.χ. 06/09) αντί για ώρα &amp; γαλάζιο γέμισμα στον πίνακα
                      </span>
                    </div>
                  </label>
                  {autoFormData.isPreviousShift && (
                    <span className="px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[10px] font-mono font-bold tracking-wide shrink-0">
                      ΓΑΛΑΖΙΟ ΧΡΩΜΑ
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1 text-xs sm:text-sm flex items-center justify-between">
                      <span>
                        Σταθμός Περιπολικού: <span className="text-red-400 font-extrabold">*</span>
                      </span>
                      {autoFormData.isPreviousShift && (
                        <span className="text-[10px] text-sky-300">Επιλογή/Πληκτρολόγηση</span>
                      )}
                    </label>
                    {autoFormData.isPreviousShift ? (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          list="prev-shift-stations-auto"
                          value={autoFormData.stationCode || ''}
                          onChange={e => setAutoFormData(prev => ({ ...prev, stationCode: normalizeStationCode(e.target.value) }))}
                          placeholder="π.χ. Α 1-1, Β 2-3..."
                          className="w-full min-h-[48px] px-3.5 py-2.5 bg-sky-950/70 border border-sky-400/60 rounded-xl font-bold font-mono text-base text-white placeholder-slate-400 focus:border-sky-300 focus:outline-hidden"
                          required
                        />
                        <datalist id="prev-shift-stations-auto">
                          {allSelectableStationOptions.map(code => (
                            <option key={code} value={code} />
                          ))}
                        </datalist>
                        <select
                          value={allSelectableStationOptions.find(o => isStationEqual(o, autoFormData.stationCode || '')) || ''}
                          onChange={e => {
                            if (e.target.value) {
                              setAutoFormData(prev => ({ ...prev, stationCode: normalizeStationCode(e.target.value) }));
                            }
                          }}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-lg text-xs font-mono text-slate-200"
                        >
                          <option value="">-- Επιλογή σταθμού ({allSelectableStationOptions.length}) --</option>
                          {pastShiftsStations.length > 0 && (
                            <optgroup label="Σταθμοί Προηγούμενων Βαρδιών">
                              {pastShiftsStations.map(c => (
                                <option key={`past-a-${c}`} value={c}>{c}</option>
                              ))}
                            </optgroup>
                          )}
                          <optgroup label="Ενεργοί Σταθμοί Τρέχουσας Βάρδιας">
                            {allActiveStations.map(s => (
                              <option key={`act-a-${s.code}`} value={s.code}>{s.code}</option>
                            ))}
                          </optgroup>
                          <optgroup label="Όλοι οι Σταθμοί Α' Κέντρου">
                            {ALL_A_KENTRO_STATIONS.map(c => (
                              <option key={`all-a-opt-${c}`} value={c}>{c}</option>
                            ))}
                          </optgroup>
                          <optgroup label="Όλοι οι Σταθμοί Β' Κέντρου">
                            {ALL_B_KENTRO_STATIONS.map(c => (
                              <option key={`all-b-opt-${c}`} value={c}>{c}</option>
                            ))}
                          </optgroup>
                          <optgroup label="Ειδικοί Σταθμοί">
                            {SPECIAL_A_STATIONS.map(c => (
                              <option key={`all-spec-opt-${c}`} value={c}>{c}</option>
                            ))}
                          </optgroup>
                        </select>
                      </div>
                    ) : (
                      <select
                        value={autoFormData.stationCode}
                        onChange={e => setAutoFormData(prev => ({ ...prev, stationCode: e.target.value }))}
                        className="w-full min-h-[48px] px-3.5 py-2.5 bg-slate-950/70 border border-white/20 rounded-xl font-bold font-mono text-base text-white focus:border-red-400 focus:outline-hidden"
                      >
                        {allActiveStations.map(s => (
                          <option key={s.code} value={s.code} className="bg-slate-900 text-white font-mono">
                            {s.code}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {autoFormData.isPreviousShift ? (
                    <div>
                      <label className="block text-sky-300 font-bold mb-1 text-xs sm:text-sm flex items-center justify-between">
                        <span>Ημερομηνία Προηγ. Βάρδιας:</span>
                        <span className="text-[10px] text-sky-400/80 font-normal">π.χ. 06/09</span>
                      </label>
                      <input
                        type="text"
                        value={autoFormData.shiftDate || autoFormData.time || ''}
                        onChange={e => {
                          const val = e.target.value;
                          setAutoFormData(prev => ({ ...prev, shiftDate: val, time: val }));
                        }}
                        placeholder="06/09"
                        className="w-full min-h-[48px] px-3.5 py-2.5 bg-sky-950/60 border border-sky-400/60 rounded-xl font-bold font-mono text-base text-sky-100 placeholder-sky-400/40 focus:border-sky-300 focus:ring-1 focus:ring-sky-300 focus:outline-hidden"
                      />
                    </div>
                  ) : (
                    <TimeInput24
                      value={autoFormData.time || ''}
                      onChange={t => setAutoFormData(prev => ({ ...prev, time: t }))}
                      themeColor="red"
                      label="Ώρα Σύλληψης:"
                    />
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-300 font-semibold text-xs sm:text-sm">
                      Αριθμός Συλληφθέντων:
                    </label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map(n => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => {
                            const count = n;
                            setAutoFormData(prev => {
                              const list = prev.arrestees ? [...prev.arrestees] : [];
                              while (list.length < count) {
                                list.push({
                                  fullName: '',
                                  lastName: '',
                                  firstName: '',
                                  fatherName: '',
                                  birthYear: '',
                                  birthPlace: '',
                                  nationality: '',
                                  detailsReason: '',
                                });
                              }
                              if (list.length > count) list.splice(count);
                              return { ...prev, arrestCount: count, arrestees: list };
                            });
                          }}
                          className={`w-7 h-7 rounded-lg font-mono font-bold text-xs border transition active:scale-95 flex items-center justify-center cursor-pointer ${
                            (autoFormData.arrestCount || 1) === n
                              ? 'bg-red-500 border-red-300 text-white font-black shadow-sm'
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
                    inputMode="numeric"
                    min="1"
                    max="6"
                    value={autoFormData.arrestCount || 1}
                    onChange={e => {
                      const count = Math.max(1, parseInt(e.target.value) || 1);
                      setAutoFormData(prev => {
                        const list = prev.arrestees ? [...prev.arrestees] : [];
                        while (list.length < count) {
                          list.push({
                            fullName: '',
                            lastName: '',
                            firstName: '',
                            fatherName: '',
                            birthYear: '',
                            birthPlace: '',
                            nationality: '',
                            detailsReason: '',
                          });
                        }
                        if (list.length > count) list.splice(count);
                        return { ...prev, arrestCount: count, arrestees: list };
                      });
                    }}
                    className="w-full min-h-[48px] px-3 py-2.5 bg-slate-950/70 border border-white/20 rounded-xl font-bold font-mono text-lg text-white text-center focus:border-red-400 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1 text-xs sm:text-sm">
                    Οδός (Τοποθεσία): {!autoFormData.isPreviousShift && <span className="text-red-400 font-extrabold">*</span>}
                    {autoFormData.isPreviousShift && <span className="text-[11px] text-sky-300 font-normal ml-1.5">(Προαιρετικό)</span>}
                  </label>
                  <input
                    type="text"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="π.χ. ΠΑΝΕΠΙΣΤΗΜΙΟΥ 10, ΑΘΗΝΑ"
                    value={autoFormData.location || ''}
                    onChange={e => setAutoFormData(prev => ({ ...prev, location: e.target.value.toUpperCase() }))}
                    required={!autoFormData.isPreviousShift}
                    className="w-full min-h-[48px] px-3.5 py-2.5 bg-slate-950/70 border border-white/20 rounded-xl font-bold text-base text-white focus:border-red-400 focus:outline-hidden"
                  />
                </div>

                <DepartmentSelector
                  value={autoFormData.competentDepartment || ''}
                  onChange={dept => setAutoFormData(prev => ({ ...prev, competentDepartment: dept }))}
                  label="Υπηρεσία που επιλήφθηκε (Τ.Δ.Ε.Ε. / Α.Τ. / ΥΠ/ΝΣΗ / Τ.Τ.):"
                  required={!autoFormData.isPreviousShift}
                  themeColor="blue"
                  idPrefix="autoforo-secretariat"
                />

                <div className="space-y-3 border-t border-white/10 pt-3">
                  <span className="font-bold text-white block uppercase tracking-wide text-xs sm:text-sm">
                    Στοιχεία Συλληφθέντων ({autoFormData.arrestees?.length || 1})
                    {autoFormData.isPreviousShift && (
                      <span className="text-[11px] text-sky-300 font-normal ml-2 lowercase">
                        (προαιρετικά σε προηγούμενη βάρδια)
                      </span>
                    )}
                  </span>
                  {(autoFormData.arrestees || []).map((person, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-950/60 border border-white/15 rounded-2xl space-y-2.5">
                      <div className="font-bold text-slate-200 border-b border-white/10 pb-1.5 flex items-center justify-between text-xs sm:text-sm">
                        <span>Συλληφθείς #{idx + 1}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] text-slate-300 block mb-1 font-semibold">
                            Επώνυμο: {!autoFormData.isPreviousShift && <span className="text-red-400 font-extrabold">*</span>}
                          </label>
                          <input
                            type="text"
                            autoCapitalize="characters"
                            autoCorrect="off"
                            spellCheck={false}
                            placeholder="π.χ. ΠΑΠΑΔΟΠΟΥΛΟΣ"
                            value={person.lastName !== undefined ? person.lastName : (person.fullName ? person.fullName.split(' ')[0] : '')}
                            onChange={e => {
                              const list = [...(autoFormData.arrestees || [])];
                              const newLastName = e.target.value.toUpperCase();
                              const currentFirstName = list[idx].firstName !== undefined ? list[idx].firstName : (list[idx].fullName ? list[idx].fullName.split(' ').slice(1).join(' ') : '');
                              list[idx] = {
                                ...list[idx],
                                lastName: newLastName,
                                fullName: `${newLastName} ${currentFirstName}`.trim(),
                              };
                              setAutoFormData(prev => ({ ...prev, arrestees: list }));
                            }}
                            required={!autoFormData.isPreviousShift}
                            className="w-full min-h-[46px] px-3 py-2 bg-slate-950/80 border border-white/20 rounded-xl font-semibold text-sm sm:text-base text-white focus:border-red-400 focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-300 block mb-1 font-semibold">
                            Όνομα: {!autoFormData.isPreviousShift && <span className="text-red-400 font-extrabold">*</span>}
                          </label>
                          <input
                            type="text"
                            autoCapitalize="characters"
                            autoCorrect="off"
                            spellCheck={false}
                            placeholder="π.χ. ΓΕΩΡΓΙΟΣ"
                            value={person.firstName !== undefined ? person.firstName : (person.fullName ? person.fullName.split(' ').slice(1).join(' ') : '')}
                            onChange={e => {
                              const list = [...(autoFormData.arrestees || [])];
                              const newFirstName = e.target.value.toUpperCase();
                              const currentLastName = list[idx].lastName !== undefined ? list[idx].lastName : (list[idx].fullName ? list[idx].fullName.split(' ')[0] : '');
                              list[idx] = {
                                ...list[idx],
                                firstName: newFirstName,
                                fullName: `${currentLastName} ${newFirstName}`.trim(),
                              };
                              setAutoFormData(prev => ({ ...prev, arrestees: list }));
                            }}
                            required={!autoFormData.isPreviousShift}
                            className="w-full min-h-[46px] px-3 py-2 bg-slate-950/80 border border-white/20 rounded-xl font-semibold text-sm sm:text-base text-white focus:border-red-400 focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1">Πατρώνυμο:</label>
                        <input
                          type="text"
                          autoCapitalize="characters"
                          autoCorrect="off"
                          spellCheck={false}
                          placeholder="π.χ. ΙΩΑΝΝΗΣ"
                          value={person.fatherName || ''}
                          onChange={e => {
                            const list = [...(autoFormData.arrestees || [])];
                            list[idx] = { ...list[idx], fatherName: e.target.value.toUpperCase() };
                            setAutoFormData(prev => ({ ...prev, arrestees: list }));
                          }}
                          className="w-full min-h-[46px] px-3 py-2 bg-slate-950/80 border border-white/20 rounded-xl font-semibold text-sm sm:text-base text-white focus:border-red-400 focus:outline-hidden"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="text-[11px] text-slate-300 block mb-1">Έτος Γέννησης:</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="π.χ. 2000"
                            value={person.birthYear || ''}
                            onChange={e => {
                              const list = [...(autoFormData.arrestees || [])];
                              list[idx] = { ...list[idx], birthYear: e.target.value };
                              setAutoFormData(prev => ({ ...prev, arrestees: list }));
                            }}
                            className="w-full min-h-[46px] px-3 py-2 bg-slate-950/80 border border-white/20 rounded-xl font-semibold text-sm sm:text-base text-white focus:border-red-400 focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-300 block mb-1">Τόπος Γέννησης:</label>
                          <input
                            type="text"
                            autoCapitalize="characters"
                            autoCorrect="off"
                            spellCheck={false}
                            placeholder="π.χ. ΑΘΗΝΑ"
                            value={person.birthPlace || ''}
                            onChange={e => {
                              const list = [...(autoFormData.arrestees || [])];
                              list[idx] = { ...list[idx], birthPlace: e.target.value.toUpperCase() };
                              setAutoFormData(prev => ({ ...prev, arrestees: list }));
                            }}
                            className="w-full min-h-[46px] px-3 py-2 bg-slate-950/80 border border-white/20 rounded-xl font-semibold text-sm sm:text-base text-white focus:border-red-400 focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-300 block mb-1">Εθνικότητα:</label>
                          <input
                            type="text"
                            autoCapitalize="characters"
                            autoCorrect="off"
                            spellCheck={false}
                            placeholder="π.χ. ΕΛΛΗΝΙΚΗ"
                            value={person.nationality || ''}
                            onChange={e => {
                              const list = [...(autoFormData.arrestees || [])];
                              list[idx] = { ...list[idx], nationality: e.target.value.toUpperCase() };
                              setAutoFormData(prev => ({ ...prev, arrestees: list }));
                            }}
                            className="w-full min-h-[46px] px-3 py-2 bg-slate-950/80 border border-white/20 rounded-xl font-semibold text-sm sm:text-base text-white focus:border-red-400 focus:outline-hidden"
                          />
                        </div>
                      </div>

                      {/* Quick Nationality Chips */}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {['ΕΛΛΗΝΙΚΗ', 'ΑΛΒΑΝΙΚΗ', 'ΠΑΚΙΣΤΑΝΙΚΗ', 'ΑΛΓΕΡΙΝΗ', 'ΣΥΡΙΑΚΗ', 'ΓΕΩΡΓΙΑΝΗ'].map(nat => (
                          <button
                            key={nat}
                            type="button"
                            onClick={() => {
                              const list = [...(autoFormData.arrestees || [])];
                              list[idx] = { ...list[idx], nationality: nat };
                              setAutoFormData(prev => ({ ...prev, arrestees: list }));
                            }}
                            className={`px-2 py-0.5 text-[10px] rounded-md border font-medium transition active:scale-95 cursor-pointer ${
                              person.nationality === nat
                                ? 'bg-red-500 text-white border-red-400 font-bold'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                            }`}
                          >
                            {nat}
                          </button>
                        ))}
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                          <label className="text-[11px] text-slate-300 font-semibold block">Αδίκημα / Αιτία:</label>
                          <div className="flex items-center gap-1.5">
                            {(person.detailsReason || '').trim().length > 0 && (
                              <button
                                type="button"
                                onClick={() => setAppendOffenseIdx(appendOffenseIdx === idx ? null : idx)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition cursor-pointer ${
                                  appendOffenseIdx === idx
                                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-sm'
                                    : 'bg-white/10 hover:bg-white/20 text-amber-300 border-amber-400/30'
                                }`}
                                title="Επιλέξτε επιπλέον αδίκημα από τα κουμπιά παρακάτω χωρίς να διαγραφεί το πρώτο"
                              >
                                {appendOffenseIdx === idx ? '✓ Προσθήκη 2ου Αδικήματος (Επιλέξτε)' : '+ 2ο Αδίκημα'}
                              </button>
                            )}
                            {(() => {
                              const detected = detectAutoforoPerformanceCategory(person.detailsReason || autoFormData.offenseCategory || '');
                              return (
                                <span className="text-[10px] font-mono text-red-300 bg-red-500/20 px-2 py-0.5 rounded-md border border-red-400/30 flex items-center gap-1 font-bold">
                                  <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                                  {detected.label}
                                </span>
                              );
                            })()}
                          </div>
                        </div>
                        <input
                          type="text"
                          autoCapitalize="characters"
                          autoCorrect="off"
                          spellCheck={false}
                          placeholder="π.χ. ΠΕΡΙ ΟΠΛΩΝ (ΜΑΧΑΙΡΙ), ΑΠΛΗ ΣΩΜΑΤΙΚΗ ΒΛΑΒΗ"
                          value={person.detailsReason || ''}
                          onChange={e => {
                            const list = [...(autoFormData.arrestees || [])];
                            const val = e.target.value.toUpperCase();
                            list[idx] = { ...list[idx], detailsReason: val };
                            const detected = detectAutoforoPerformanceCategory(val);
                            setAutoFormData(prev => ({
                              ...prev,
                              arrestees: list,
                              offenseCategory: detected.id,
                              offenseTitle: val || detected.label,
                            }));
                          }}
                          className="w-full min-h-[46px] px-3 py-2 bg-slate-950/80 border border-white/20 rounded-xl font-semibold text-sm sm:text-base text-white focus:border-red-400 focus:outline-hidden"
                        />

                        {/* Quick common offense chips */}
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {[
                            { label: 'ΚΛΟΠΗ', cat: 'ΚΛΟΠΕΣ_ΔΙΑΡΡΗΞΕΙΣ' },
                            { label: 'ΔΙΑΡΡΗΞΗ', cat: 'ΚΛΟΠΕΣ_ΔΙΑΡΡΗΞΕΙΣ' },
                            { label: 'ΑΠΟΠΕΙΡΑ ΔΙΑΡΡΗΞΗΣ', cat: 'ΚΛΟΠΕΣ_ΔΙΑΡΡΗΞΕΙΣ' },
                            { label: 'ΑΠΟΠΕΙΡΑ ΚΛΟΠΗΣ', cat: 'ΚΛΟΠΕΣ_ΔΙΑΡΡΗΞΕΙΣ' },
                            { label: 'ΝΑΡΚΩΤΙΚΑ (Ν. 4139/13)', cat: 'ΝΑΡΚΩΤΙΚΑ' },
                            { label: 'ΠΕΡΙ ΟΠΛΩΝ (Ν. 2168/93)', cat: 'ΟΠΛΑ' },
                            { label: 'ΛΗΣΤΕΙΑ', cat: 'ΛΗΣΤΕΙΑ' },
                            { label: 'ΑΡΠΑΓΗ ΤΣΑΝΤΑΣ', cat: 'ΑΡΠΑΓΗ_ΤΣΑΝΤΑΣ' },
                            { label: 'ΑΠΛΗ ΣΩΜΑΤΙΚΗ ΒΛΑΒΗ', cat: 'ΛΟΙΠΑ' },
                            { label: 'ΕΝΔΟΟΙΚΟΓΕΝΕΙΑΚΗ ΒΙΑ', cat: 'ΛΟΙΠΑ' },
                            { label: 'ΑΠΕΙΘΕΙΑ', cat: 'ΛΟΙΠΑ' },
                          ].map(chip => {
                            const isAppending = appendOffenseIdx === idx;
                            const isIncluded = (person.detailsReason || '').toUpperCase().includes(chip.label);
                            return (
                              <button
                                key={chip.label}
                                type="button"
                                onClick={() => {
                                  const list = [...(autoFormData.arrestees || [])];
                                  const currentReason = (list[idx].detailsReason || '').trim();
                                  const nextReason =
                                    isAppending && currentReason
                                      ? mergeOffenseReasonSegment(
                                          currentReason,
                                          chip.label,
                                          detectAutoforoPerformanceCategory(chip.label).key,
                                          true
                                        )
                                      : chip.label;
                                  list[idx] = { ...list[idx], detailsReason: nextReason };
                                  const detected = detectAutoforoPerformanceCategory(nextReason);
                                  setAutoFormData(prev => ({
                                    ...prev,
                                    arrestees: list,
                                    offenseCategory: detected.id,
                                    offenseTitle: nextReason,
                                  }));
                                  if (isAppending) setAppendOffenseIdx(null);
                                }}
                                className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                                  isIncluded
                                    ? 'bg-red-500 text-white border-red-300 font-bold shadow-sm'
                                    : isAppending
                                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
                                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                                }`}
                              >
                                {isAppending && !isIncluded ? `+ ${chip.label}` : chip.label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Dedicated Conditional Window for Weapons, Narcotics, Robbery & Theft */}
                        <AutoforoSpecializedFields
                          offenseCategory={autoFormData.offenseCategory || detectAutoforoPerformanceCategory(person.detailsReason || '').id}
                          detailsReason={person.detailsReason || ''}
                          weaponType={person.weaponType || autoFormData.weaponType || ''}
                          knifeLength={person.knifeLength || autoFormData.knifeLength || ''}
                          drugType={person.drugType || autoFormData.drugType || ''}
                          drugQuantity={person.drugQuantity || autoFormData.drugQuantity || ''}
                          robberyType={person.robberyType || autoFormData.robberyType || 'ΛΗΣΤΕΙΑ'}
                          robberyMethod={person.robberyMethod || autoFormData.robberyMethod || ''}
                          robberyStolenItem={person.robberyStolenItem || autoFormData.robberyStolenItem || ''}
                          theftType={person.theftType || autoFormData.theftType || 'ΚΛΟΠΗ'}
                          theftFrom={person.theftFrom || autoFormData.theftFrom || ''}
                          theftStolenItem={person.theftStolenItem || autoFormData.theftStolenItem || ''}
                          onUpdateWeapon={(wType, kLen) => {
                            const list = [...(autoFormData.arrestees || [])];
                            list[idx].weaponType = wType;
                            if (kLen !== undefined) list[idx].knifeLength = kLen;
                            const formatted = formatWeaponReason(wType, list[idx].knifeLength);
                            const merged = mergeOffenseReasonSegment(list[idx].detailsReason || '', formatted, 'syllipseisOpla', false);
                            list[idx].detailsReason = merged;
                            const detected = detectAutoforoPerformanceCategory(merged);
                            setAutoFormData(prev => ({
                              ...prev,
                              arrestees: list,
                              offenseCategory: detected.id,
                              offenseTitle: merged,
                              weaponType: wType,
                              knifeLength: list[idx].knifeLength,
                            }));
                          }}
                          onUpdateDrug={(dType, dQty) => {
                            const list = [...(autoFormData.arrestees || [])];
                            list[idx].drugType = dType;
                            if (dQty !== undefined) list[idx].drugQuantity = dQty;
                            const formatted = formatDrugReason(dType, list[idx].drugQuantity);
                            const merged = mergeOffenseReasonSegment(list[idx].detailsReason || '', formatted, 'syllipseisNarkotika', false);
                            list[idx].detailsReason = merged;
                            const detected = detectAutoforoPerformanceCategory(merged);
                            setAutoFormData(prev => ({
                              ...prev,
                              arrestees: list,
                              offenseCategory: detected.id,
                              offenseTitle: merged,
                              drugType: dType,
                              drugQuantity: list[idx].drugQuantity,
                            }));
                          }}
                          onUpdateRobbery={(rType, rMethod, rStolen) => {
                            const list = [...(autoFormData.arrestees || [])];
                            list[idx].robberyType = rType;
                            list[idx].robberyMethod = rMethod;
                            list[idx].robberyStolenItem = rStolen;
                            const formatted = formatRobberyReason(rType, rMethod, rStolen);
                            const merged = mergeOffenseReasonSegment(list[idx].detailsReason || '', formatted, 'syllipseisListia', false);
                            list[idx].detailsReason = merged;
                            const detected = detectAutoforoPerformanceCategory(merged);
                            setAutoFormData(prev => ({
                              ...prev,
                              arrestees: list,
                              offenseCategory: detected.id,
                              offenseTitle: merged,
                              robberyType: rType,
                              robberyMethod: rMethod,
                              robberyStolenItem: rStolen,
                            }));
                          }}
                          onUpdateTheft={(tType, tFrom, tStolen) => {
                            const list = [...(autoFormData.arrestees || [])];
                            list[idx].theftType = tType;
                            list[idx].theftFrom = tFrom;
                            list[idx].theftStolenItem = tStolen;
                            const formatted = formatTheftReason(tType, tFrom, tStolen);
                            const merged = mergeOffenseReasonSegment(list[idx].detailsReason || '', formatted, 'syllipseisKlopesDiarrixeis', false);
                            list[idx].detailsReason = merged;
                            const detected = detectAutoforoPerformanceCategory(merged);
                            setAutoFormData(prev => ({
                              ...prev,
                              arrestees: list,
                              offenseCategory: detected.id,
                              offenseTitle: merged,
                              theftType: tType,
                              theftFrom: tFrom,
                              theftStolenItem: tStolen,
                            }));
                          }}
                        />

                        {/* 6 Official Categories selector */}
                        <div className="mt-3 pt-2.5 border-t border-white/10">
                          <label className="text-[11px] text-amber-300 font-bold block mb-1.5 uppercase tracking-wider flex items-center justify-between">
                            <span>Κατηγορία για την Απόδοση (6 Κατηγορίες):</span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {OFFICIAL_AUTOFORO_CATEGORIES.map(cat => {
                              const activeCat = autoFormData.offenseCategory || detectAutoforoPerformanceCategory(person.detailsReason || '').id;
                              const isSelected = activeCat === cat.id;
                              return (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => {
                                    setAutoFormData(prev => ({
                                      ...prev,
                                      offenseCategory: cat.id,
                                    }));
                                  }}
                                  className={`p-2 rounded-xl text-left border transition active:scale-95 flex flex-col justify-between cursor-pointer ${
                                    isSelected
                                      ? 'bg-red-600/90 border-red-300 text-white font-black shadow-md shadow-red-950/50'
                                      : 'bg-slate-950/70 border-white/10 text-slate-300 hover:text-white hover:bg-white/5'
                                  }`}
                                >
                                  <span className="text-xs font-bold leading-tight">{cat.label}</span>
                                  <span className="text-[10px] text-slate-300/80 mt-0.5 line-clamp-1">{cat.description}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Bar Footer */}
              <div className="sticky bottom-0 p-3.5 sm:p-4 bg-slate-900/98 border-t border-white/15 flex items-center justify-end gap-3 shrink-0 backdrop-blur-md z-10">
                <button
                  type="button"
                  onClick={() => {
                    setEditingAuto(null);
                    setShowAutoModal(false);
                  }}
                  className="min-h-[48px] px-5 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl font-semibold border border-white/10 transition active:scale-95 cursor-pointer"
                >
                  Ακύρωση
                </button>
                <button
                  type="submit"
                  disabled={autoFormData.isPreviousShift ? !autoFormData.stationCode?.trim() : (!autoFormData.location?.trim() || !autoFormData.competentDepartment?.trim())}
                  className={`min-h-[48px] px-7 py-2.5 rounded-xl font-bold text-base shadow-lg transition active:scale-95 cursor-pointer ${
                    (autoFormData.isPreviousShift ? Boolean(autoFormData.stationCode?.trim()) : Boolean(autoFormData.location?.trim() && autoFormData.competentDepartment?.trim()))
                      ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-950/50 border border-red-400/30 backdrop-blur-md'
                      : 'bg-slate-800 text-slate-500 border border-white/5 cursor-not-allowed opacity-50'
                  }`}
                >
                  {editingAuto ? 'Ενημέρωση' : 'Καταχώρηση'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VEHICLE MODAL */}
      {showVehicleModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-900 border border-white/20 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <Car className="w-5 h-5 text-blue-400" />
                <span>{editingVehicle ? 'Επεξεργασία Ανευρεθέντος Οχήματος' : 'Καταχώρηση Ανευρεθέντος Οχήματος'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowVehicleModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVehicle} className="space-y-4 text-xs">
              {/* Previous Shift Toggle */}
              <div className="p-3 bg-sky-950/40 border border-sky-500/30 rounded-2xl flex items-center justify-between gap-3">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(vehicleFormData.isPreviousShift)}
                    onChange={e => {
                      const checked = e.target.checked;
                      const defaultPrevDate = getDefaultPreviousDate(shift.date);
                      setVehicleFormData(prev => ({
                        ...prev,
                        isPreviousShift: checked,
                        shiftDate: checked ? (prev.shiftDate || defaultPrevDate) : '',
                        time: checked ? (prev.shiftDate || defaultPrevDate) : getCurrentTime24(),
                      }));
                    }}
                    className="w-4 h-4 rounded border-sky-400 text-sky-600 focus:ring-sky-500 cursor-pointer accent-sky-500"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs sm:text-sm font-bold text-sky-200 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" />
                      Ανεύρεση Προηγούμενης Βάρδιας
                    </span>
                    <span className="text-[11px] text-sky-300/70">
                      Εμφάνιση ημερομηνίας (π.χ. 06/09) αντί για ώρα &amp; γαλάζιο γέμισμα στον πίνακα
                    </span>
                  </div>
                </label>
                {vehicleFormData.isPreviousShift && (
                  <span className="px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[10px] font-mono font-bold tracking-wide shrink-0">
                    ΓΑΛΑΖΙΟ ΧΡΩΜΑ
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {vehicleFormData.isPreviousShift ? (
                  <div>
                    <label className="text-sky-300 font-bold block mb-1 flex items-center justify-between">
                      <span>Ημερομηνία Προηγ. Βάρδιας:</span>
                      <span className="text-[10px] text-sky-400/80 font-normal">π.χ. 06/09</span>
                    </label>
                    <input
                      type="text"
                      value={vehicleFormData.shiftDate || vehicleFormData.time || ''}
                      onChange={e => {
                        const val = e.target.value;
                        setVehicleFormData(prev => ({ ...prev, shiftDate: val, time: val }));
                      }}
                      placeholder="06/09"
                      className="w-full bg-sky-950/60 border border-sky-400/60 rounded-xl px-3 py-2 text-sky-100 font-mono font-bold placeholder-sky-400/40 focus:border-sky-300 focus:outline-hidden"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="text-slate-300 font-bold block mb-1">Ώρα</label>
                    <TimeInput24
                      value={vehicleFormData.time || ''}
                      onChange={val => setVehicleFormData(prev => ({ ...prev, time: val }))}
                    />
                  </div>
                )}
                <div>
                  <label className="text-slate-300 font-bold block mb-1 flex items-center justify-between">
                    <span>Σταθμός:</span>
                    {vehicleFormData.isPreviousShift && (
                      <span className="text-[10px] text-sky-300">Επιλογή/Πληκτρολόγηση</span>
                    )}
                  </label>
                  {vehicleFormData.isPreviousShift ? (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        list="prev-shift-stations-veh"
                        value={vehicleFormData.stationCode || ''}
                        onChange={e => setVehicleFormData(prev => ({ ...prev, stationCode: normalizeStationCode(e.target.value) }))}
                        placeholder="π.χ. Α 1-1, Β 2-3..."
                        className="w-full bg-sky-950/70 border border-sky-400/60 rounded-xl px-3 py-2 text-white font-mono font-bold placeholder-slate-400 focus:border-sky-300 focus:outline-hidden"
                        required
                      />
                      <datalist id="prev-shift-stations-veh">
                        {allSelectableStationOptions.map(code => (
                          <option key={code} value={code} />
                        ))}
                      </datalist>
                      <select
                        value={allSelectableStationOptions.find(o => isStationEqual(o, vehicleFormData.stationCode || '')) || ''}
                        onChange={e => {
                          if (e.target.value) {
                            setVehicleFormData(prev => ({ ...prev, stationCode: normalizeStationCode(e.target.value) }));
                          }
                        }}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-lg text-xs font-mono text-slate-200"
                      >
                        <option value="">-- Επιλογή σταθμού ({allSelectableStationOptions.length}) --</option>
                        {pastShiftsStations.length > 0 && (
                          <optgroup label="Σταθμοί Προηγούμενων Βαρδιών">
                            {pastShiftsStations.map(c => (
                              <option key={`past-v-${c}`} value={c}>{c}</option>
                            ))}
                          </optgroup>
                        )}
                        <optgroup label="Ενεργοί Σταθμοί Τρέχουσας Βάρδιας">
                          {allActiveStations.map(s => (
                            <option key={`act-v-${s.code}`} value={s.code}>{s.code}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Όλοι οι Σταθμοί Α' Κέντρου">
                          {ALL_A_KENTRO_STATIONS.map(c => (
                            <option key={`all-a-v-${c}`} value={c}>{c}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Όλοι οι Σταθμοί Β' Κέντρου">
                          {ALL_B_KENTRO_STATIONS.map(c => (
                            <option key={`all-b-v-${c}`} value={c}>{c}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Ειδικοί Σταθμοί">
                          {SPECIAL_A_STATIONS.map(c => (
                            <option key={`all-spec-v-${c}`} value={c}>{c}</option>
                          ))}
                        </optgroup>
                      </select>
                    </div>
                  ) : (
                    <select
                      value={vehicleFormData.stationCode}
                      onChange={e => setVehicleFormData(prev => ({ ...prev, stationCode: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-white font-mono"
                    >
                      {allActiveStations.map(s => (
                        <option key={s.code} value={s.code}>
                          {s.code}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  Στοιχεία Κυκλοφορίας (Πινακίδα) {vehicleFormData.isPreviousShift && <span className="text-[10px] text-sky-300 font-normal ml-1">(Προαιρετικό)</span>}
                </label>
                <input
                  type="text"
                  value={vehicleFormData.plateAndDetails || ''}
                  onChange={e => setVehicleFormData(prev => ({ ...prev, plateAndDetails: e.target.value }))}
                  placeholder="π.χ. ΥΖΟ 1234"
                  className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-white font-mono"
                  required={!vehicleFormData.isPreviousShift}
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  Οδός - Αρμόδιο Τμήμα {vehicleFormData.isPreviousShift && <span className="text-[10px] text-sky-300 font-normal ml-1">(Προαιρετικό)</span>}
                </label>
                <input
                  type="text"
                  value={vehicleFormData.locationAndDept || ''}
                  onChange={e => setVehicleFormData(prev => ({ ...prev, locationAndDept: e.target.value }))}
                  placeholder="π.χ. ΑΧΑΡΝΩΝ 100 - Τ.Δ.Ε.Ε. ΑΓΙΟΥ ΠΑΝΤΕΛΕΗΜΟΝΑ"
                  className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-white"
                  required={!vehicleFormData.isPreviousShift}
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1.5">Τύπος Οχήματος</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { val: 'ΑΥΤΟΚΙΝΗΤΟ - Ι.Χ.Φ.', label: 'ΑΥΤΟΚΙΝΗΤΟ - Ι.Χ.Φ.' },
                    { val: 'ΔΙΚΥΚΛΟ', label: 'ΔΙΚΥΚΛΟ' },
                  ].map(t => {
                    const isSelected = vehicleFormData.vehicleType === t.val || 
                      (t.val === 'ΑΥΤΟΚΙΝΗΤΟ - Ι.Χ.Φ.' && (vehicleFormData.vehicleType === 'ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ., Φ.' || vehicleFormData.vehicleType === 'Ι.Χ.Ε.' || vehicleFormData.vehicleType === 'ΦΟΡΤΗΓΟ' || vehicleFormData.vehicleType === 'Φ/Γ' || vehicleFormData.vehicleType === 'ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ.Φ.')) ||
                      (t.val === 'ΔΙΚΥΚΛΟ' && vehicleFormData.vehicleType === 'Δ/Κ');
                    return (
                      <button
                        key={t.val}
                        type="button"
                        onClick={() => setVehicleFormData(prev => ({ ...prev, vehicleType: t.val as any }))}
                        className={`py-2 px-2 rounded-xl font-bold text-center border transition cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                            : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1.5">Τρόπος Ανεύρεσης</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 'ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ', label: 'ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ' },
                    { val: 'ΣΗΜΑ Κ.Α.Δ.', label: 'ΣΗΜΑ Κ.Α.Δ.' },
                    { val: 'ΚΑΤΑΔΙΩΞΗ', label: 'ΚΑΤΑΔΙΩΞΗ' },
                  ].map(m => {
                    const isSelected = vehicleFormData.recoveryMethod === m.val ||
                      (m.val === 'ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ' && (vehicleFormData.recoveryMethod === 'ΑΥΤΟΤΕΛΩΣ' || vehicleFormData.recoveryMethod === 'ΑΝΕΥΡΕΘΕΝ' || vehicleFormData.recoveryMethod === 'ΚΛΑΠΕΝ' || !vehicleFormData.recoveryMethod)) ||
                      (m.val === 'ΣΗΜΑ Κ.Α.Δ.' && vehicleFormData.recoveryMethod === 'ΚΑΤΟΠΙΝ ΣΗΜΑΤΟΣ') ||
                      (m.val === 'ΚΑΤΑΔΙΩΞΗ' && (vehicleFormData.recoveryMethod === 'ΜΕ ΣΥΛΛΗΨΗ' || vehicleFormData.recoveryMethod === 'ΚΑΤΑΣΧΕΘΕΝ'));
                    return (
                      <button
                        key={m.val}
                        type="button"
                        onClick={() => setVehicleFormData(prev => ({ ...prev, recoveryMethod: m.val as any }))}
                        className={`py-2 px-2 rounded-xl font-bold text-center text-xs border transition cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 border-emerald-400 text-white shadow-md'
                            : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowVehicleModal(false)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/15 text-slate-300 rounded-xl font-bold transition cursor-pointer"
                >
                  Ακύρωση
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition shadow-lg shadow-blue-950/50 cursor-pointer"
                >
                  {editingVehicle ? 'Ενημέρωση Ανεύρεσης' : 'Αποθήκευση'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

