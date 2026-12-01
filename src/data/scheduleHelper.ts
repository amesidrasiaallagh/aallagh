import { ShiftType } from '../types';

export interface ScheduleDuty {
  id: string;
  date: string; // e.g. "01/09/2026", "02/09/2026", "03-04/09/2026", "05/09/2026", etc.
  startDateIso: string; // "2026-09-01"
  timeRange: string; // "05:30-13:00", "13:00-21:00", "21:00-05:30"
  shiftType: ShiftType;
  shiftName: string; // e.g. "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ"
  shiftLabel: string; // e.g. "Πρωινή (05:30-13:00)"
  isNight: boolean;
}

export const GREEK_MONTHS = [
  { id: 'ALL', label: 'Όλοι οι Μήνες', short: 'Όλοι' },
  { id: '01', label: 'Ιανουάριος', short: 'Ιαν', monthNum: 1 },
  { id: '02', label: 'Φεβρουάριος', short: 'Φεβ', monthNum: 2 },
  { id: '03', label: 'Μάρτιος', short: 'Μάρ', monthNum: 3 },
  { id: '04', label: 'Απρίλιος', short: 'Απρ', monthNum: 4 },
  { id: '05', label: 'Μάιος', short: 'Μάι', monthNum: 5 },
  { id: '06', label: 'Ιούνιος', short: 'Ιούν', monthNum: 6 },
  { id: '07', label: 'Ιούλιος', short: 'Ιούλ', monthNum: 7 },
  { id: '08', label: 'Αύγουστος', short: 'Αύγ', monthNum: 8 },
  { id: '09', label: 'Σεπτέμβριος', short: 'Σεπ', monthNum: 9 },
  { id: '10', label: 'Οκτώβριος', short: 'Οκτ', monthNum: 10 },
  { id: '11', label: 'Νοέμβριος', short: 'Νοέ', monthNum: 11 },
  { id: '12', label: 'Δεκέμβριος', short: 'Δεκ', monthNum: 12 },
];

export function getMonthFromDateStr(dateStr: string): string {
  if (!dateStr) return '';
  const clean = dateStr.trim();
  // Format may be DD/MM/YYYY or DD-DD/MM/YYYY
  const parts = clean.split('/');
  if (parts.length >= 2) {
    return parts[1].padStart(2, '0');
  }
  return '';
}

/**
 * 4-day cycle rotation for Α' Αλλαγή Περιπολικών
 * Anchor: 01/09/2026 is Πρωινή (05:30-13:00)
 * Cycle:
 * Day 0: Πρωινή 05:30-13:00
 * Day 1: Απογευματινή 13:00-21:00
 * Day 2: Νυχτερινή 21:00-05:30 (crosses to Day 3, e.g. 03-04/09/2026)
 * Day 3: Ρεπό (no shift starts on this calendar day)
 * Next cycle begins Day 4: Πρωινή 05:30-13:00
 * 
 * Works for ANY year from 2026 and forever into the future.
 */

const yearDutiesCache = new Map<number, ScheduleDuty[]>();

export function generateScheduleDutiesForYear(year: number): ScheduleDuty[] {
  if (year < 2026) return [];
  if (yearDutiesCache.has(year)) {
    return yearDutiesCache.get(year)!;
  }

  const duties: ScheduleDuty[] = [];
  // For 2026, start strictly from 01/09/2026. For future years, start from 01/01/{year}.
  const startDate = year === 2026 ? new Date(2026, 8, 1) : new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  const totalDays = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const anchorDate = new Date(2026, 8, 1); // 01/09/2026 (Month 8 is September in JS Date)

  for (let i = 0; i < totalDays; i++) {
    const current = new Date(startDate);
    current.setDate(startDate.getDate() + i);

    // Calculate whole calendar day difference from 01/09/2026
    const diffTime = current.getTime() - anchorDate.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    const cycleMod = ((diffDays % 4) + 4) % 4;

    const y = current.getFullYear();
    const m = String(current.getMonth() + 1).padStart(2, '0');
    const d = String(current.getDate()).padStart(2, '0');
    const dateStr = `${d}/${m}/${y}`;
    const isoStr = `${y}-${m}-${d}`;

    if (cycleMod === 0) {
      // Day 0: Πρωινή (05:30-13:00)
      duties.push({
        id: `shift-${d}_${m}_${y}-0530-1300`,
        date: dateStr,
        startDateIso: isoStr,
        timeRange: '05:30-13:00',
        shiftType: 'MORNING',
        shiftName: "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ",
        shiftLabel: 'Πρωινή 05:30-13:00',
        isNight: false,
      });
    } else if (cycleMod === 1) {
      // Day 1: Απογευματινή (13:00-21:00)
      duties.push({
        id: `shift-${d}_${m}_${y}-1300-2100`,
        date: dateStr,
        startDateIso: isoStr,
        timeRange: '13:00-21:00',
        shiftType: 'AFTERNOON',
        shiftName: "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ",
        shiftLabel: 'Απογευματινή 13:00-21:00',
        isNight: false,
      });
    } else if (cycleMod === 2) {
      // Day 2: Νυχτερινή (21:00-05:30)
      // Overnight date formatting (e.g. 03-04/09/2026)
      const nextDay = new Date(current);
      nextDay.setDate(nextDay.getDate() + 1);
      const nd = String(nextDay.getDate()).padStart(2, '0');
      const nm = String(nextDay.getMonth() + 1).padStart(2, '0');
      const ny = nextDay.getFullYear();

      const nightDateStr = m === nm ? `${d}-${nd}/${m}/${y}` : `${d}/${m}-${nd}/${nm}/${ny}`;
      duties.push({
        id: `shift-${d}-${nd}_${m}_${y}-2100-0530`,
        date: nightDateStr,
        startDateIso: isoStr,
        timeRange: '21:00-05:30',
        shiftType: 'NIGHT',
        shiftName: "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ",
        shiftLabel: 'Νυχτερινή 21:00-05:30',
        isNight: true,
      });
    }
    // cycleMod === 3 is Rest / Recovery day (no shift starting)
  }

  yearDutiesCache.set(year, duties);
  return duties;
}

export function generateScheduleDuties(startYear = 2026, endYear = 2027): ScheduleDuty[] {
  const result: ScheduleDuty[] = [];
  for (let y = startYear; y <= endYear; y++) {
    result.push(...generateScheduleDutiesForYear(y));
  }
  return result;
}

export function getDutyById(shiftId: string): ScheduleDuty | null {
  if (!shiftId) return null;
  const match = shiftId.match(/(\d{4})/);
  if (!match) return null;
  const year = parseInt(match[1], 10);
  if (isNaN(year) || year < 2026) return null;
  const duties = generateScheduleDutiesForYear(year);
  const exact = duties.find(d => d.id === shiftId);
  if (exact) return exact;

  // Normalized matching (removes dashes, underscores, colons)
  const normInput = shiftId.replace(/[-_:]/g, '').toLowerCase();
  return duties.find(d => d.id.replace(/[-_:]/g, '').toLowerCase() === normInput) || null;
}

export function getCurrentScheduleDuty(now = new Date()): ScheduleDuty {
  const year = Math.max(2026, now.getFullYear());
  const duties = generateScheduleDutiesForYear(year);
  const nowIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
  // 1. Try to find duty that started today
  const todayDuties = duties.filter(d => d.startDateIso === nowIso);
  if (todayDuties.length > 0) {
    return todayDuties[0];
  }
  
  // 2. If today is a rest day (cycleMod === 3) or no duty today, find most recent duty in the past
  const pastDuties = duties.filter(d => d.startDateIso <= nowIso);
  if (pastDuties.length > 0) {
    return pastDuties[pastDuties.length - 1];
  }
  
  return duties[0];
}

export function getShiftChronologicalKey(shift: { id?: string; date?: string; timeRange?: string; startDateIso?: string }): string {
  if (shift.startDateIso) {
    const time = (shift.timeRange || '').split('-')[0].replace(':', '') || '0000';
    return `${shift.startDateIso}_${time}`;
  }
  if (shift.id) {
    const m = shift.id.match(/shift-(\d{2})(?:-\d{2})?_(\d{2})_(\d{4})-(\d{4})/);
    if (m) {
      return `${m[3]}-${m[2]}-${m[1]}_${m[4]}`;
    }
  }
  if (shift.date) {
    // Check overnight crossing month e.g. "30/11-01/12/2026" or "31/12-01/01/2028"
    const crossMonthMatch = shift.date.match(/(\d{2})\/(\d{2})-\d{2}\/\d{2}\/(\d{4})/);
    if (crossMonthMatch) {
      const time = (shift.timeRange || '').split('-')[0].replace(':', '') || '0000';
      return `${crossMonthMatch[3]}-${crossMonthMatch[2]}-${crossMonthMatch[1]}_${time}`;
    }
    // Normal or simple overnight: "01/09/2026" or "03-04/09/2026"
    const normalMatch = shift.date.match(/(\d{2})(?:-\d{2})?\/(\d{2})\/(\d{4})/);
    if (normalMatch) {
      const time = (shift.timeRange || '').split('-')[0].replace(':', '') || '0000';
      return `${normalMatch[3]}-${normalMatch[2]}-${normalMatch[1]}_${time}`;
    }
  }
  return shift.id || '';
}

export const GREEK_MONTH_NAMES = [
  'Ιανουάριος',
  'Φεβρουάριος',
  'Μάρτιος',
  'Απρίλιος',
  'Μάιος',
  'Ιούνιος',
  'Ιούλιος',
  'Αύγουστος',
  'Σεπτέμβριος',
  'Οκτώβριος',
  'Νοέμβριος',
  'Δεκέμβριος',
];

export const GREEK_DAY_NAMES = ['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ', 'Σαβ', 'Κυρ'];

export interface DayShiftInfo {
  dateStr: string; // DD/MM/YYYY
  dayNumber: number;
  dayOfWeek: number; // 1=Mon, 7=Sun
  shiftType: 'ΠΡΩΙ' | 'ΑΠΟΓΕΥΜΑ' | 'ΝΥΧΤΑ' | 'ΡΕΠΟ';
  timeRange: string;
}

export function getShiftInfoForDate(date: Date): { shiftType: 'ΠΡΩΙ' | 'ΑΠΟΓΕΥΜΑ' | 'ΝΥΧΤΑ' | 'ΡΕΠΟ'; timeRange: string } {
  const anchorDate = new Date(2026, 8, 1); // 01/09/2026 (ΠΡΩΙ)
  const normalizedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffTime = normalizedDate.getTime() - anchorDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  const cycleMod = ((diffDays % 4) + 4) % 4;

  switch (cycleMod) {
    case 0:
      return { shiftType: 'ΠΡΩΙ', timeRange: '05:30-13:00' };
    case 1:
      return { shiftType: 'ΑΠΟΓΕΥΜΑ', timeRange: '13:00-21:00' };
    case 2:
      return { shiftType: 'ΝΥΧΤΑ', timeRange: '21:00-05:30' };
    case 3:
      return { shiftType: 'ΡΕΠΟ', timeRange: 'Εκτός Υπηρεσίας' };
    default:
      return { shiftType: 'ΠΡΩΙ', timeRange: '05:30-13:00' };
  }
}

export function getMonthlySchedule(year: number, monthIndex: number): DayShiftInfo[] {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const result: DayShiftInfo[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const curDate = new Date(year, monthIndex, d);
    const dayOfWeek = curDate.getDay() === 0 ? 7 : curDate.getDay();
    const info = getShiftInfoForDate(curDate);
    const dateStr = `${String(d).padStart(2, '0')}/${String(monthIndex + 1).padStart(2, '0')}/${year}`;

    result.push({
      dateStr,
      dayNumber: d,
      dayOfWeek,
      shiftType: info.shiftType,
      timeRange: info.timeRange,
    });
  }

  return result;
}

export function getAll2026Days(): DayShiftInfo[] {
  const result: DayShiftInfo[] = [];
  for (let m = 0; m < 12; m++) {
    result.push(...getMonthlySchedule(2026, m));
  }
  return result;
}

export const PRECONFIGURED_SCHEDULE_DUTIES = generateScheduleDuties();

