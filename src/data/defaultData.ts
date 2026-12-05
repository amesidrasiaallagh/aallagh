import { ShiftData, PatrolPerformance, ShiftType } from '../types';
import { getCurrentScheduleDuty } from './scheduleHelper';

// Full catalogue of A' Kentro Stations: A 1-1 to A 9-6 and special stations
export const ALL_A_KENTRO_STATIONS = [
  'Α 1-1', 'Α 1-2', 'Α 1-3', 'Α 1-4', 'Α 1-5', 'Α 1-6',
  'Α 2-1', 'Α 2-2', 'Α 2-3', 'Α 2-4', 'Α 2-5', 'Α 2-6',
  'Α 3-1', 'Α 3-2', 'Α 3-3', 'Α 3-4', 'Α 3-5', 'Α 3-6',
  'Α 4-1', 'Α 4-2', 'Α 4-3', 'Α 4-4', 'Α 4-5', 'Α 4-6',
  'Α 5-1', 'Α 5-2', 'Α 5-3', 'Α 5-4', 'Α 5-5', 'Α 5-6',
  'Α 6-1', 'Α 6-2', 'Α 6-3', 'Α 6-4', 'Α 6-5', 'Α 6-6',
  'Α 7-1', 'Α 7-2', 'Α 7-3', 'Α 7-4', 'Α 7-5', 'Α 7-6',
  'Α 8-1', 'Α 8-2', 'Α 8-3', 'Α 8-4', 'Α 8-5', 'Α 8-6',
  'Α 9-1', 'Α 9-2', 'Α 9-3', 'Α 9-4', 'Α 9-5', 'Α 9-6',
];

export const A_SERIES_ROWS = [
  { rowName: 'Τομέας 1', prefix: 'Α 1', stations: ['Α 1-1', 'Α 1-2', 'Α 1-3', 'Α 1-4', 'Α 1-5', 'Α 1-6'] },
  { rowName: 'Τομέας 2', prefix: 'Α 2', stations: ['Α 2-1', 'Α 2-2', 'Α 2-3', 'Α 2-4', 'Α 2-5', 'Α 2-6'] },
  { rowName: 'Τομέας 3', prefix: 'Α 3', stations: ['Α 3-1', 'Α 3-2', 'Α 3-3', 'Α 3-4', 'Α 3-5', 'Α 3-6'] },
  { rowName: 'Τομέας 4', prefix: 'Α 4', stations: ['Α 4-1', 'Α 4-2', 'Α 4-3', 'Α 4-4', 'Α 4-5', 'Α 4-6'] },
  { rowName: 'Τομέας 5', prefix: 'Α 5', stations: ['Α 5-1', 'Α 5-2', 'Α 5-3', 'Α 5-4', 'Α 5-5', 'Α 5-6'] },
  { rowName: 'Τομέας 6', prefix: 'Α 6', stations: ['Α 6-1', 'Α 6-2', 'Α 6-3', 'Α 6-4', 'Α 6-5', 'Α 6-6'] },
  { rowName: 'Τομέας 7', prefix: 'Α 7', stations: ['Α 7-1', 'Α 7-2', 'Α 7-3', 'Α 7-4', 'Α 7-5', 'Α 7-6'] },
  { rowName: 'Τομέας 8', prefix: 'Α 8', stations: ['Α 8-1', 'Α 8-2', 'Α 8-3', 'Α 8-4', 'Α 8-5', 'Α 8-6'] },
  { rowName: 'Τομέας 9', prefix: 'Α 9', stations: ['Α 9-1', 'Α 9-2', 'Α 9-3', 'Α 9-4', 'Α 9-5', 'Α 9-6'] },
];

export const SPECIAL_A_STATIONS = ['Α 106Α', 'Α 106Α1', 'Α 106Α2'];

// Full catalogue of B' Kentro Stations: B 1-1 to B 9-6
export const ALL_B_KENTRO_STATIONS = [
  'Β 1-1', 'Β 1-2', 'Β 1-3', 'Β 1-4', 'Β 1-5', 'Β 1-6',
  'Β 2-1', 'Β 2-2', 'Β 2-3', 'Β 2-4', 'Β 2-5', 'Β 2-6',
  'Β 3-1', 'Β 3-2', 'Β 3-3', 'Β 3-4', 'Β 3-5', 'Β 3-6',
  'Β 4-1', 'Β 4-2', 'Β 4-3', 'Β 4-4', 'Β 4-5', 'Β 4-6',
  'Β 5-1', 'Β 5-2', 'Β 5-3', 'Β 5-4', 'Β 5-5', 'Β 5-6',
  'Β 6-1', 'Β 6-2', 'Β 6-3', 'Β 6-4', 'Β 6-5', 'Β 6-6',
  'Β 7-1', 'Β 7-2', 'Β 7-3', 'Β 7-4', 'Β 7-5', 'Β 7-6',
  'Β 8-1', 'Β 8-2', 'Β 8-3', 'Β 8-4', 'Β 8-5', 'Β 8-6',
  'Β 9-1', 'Β 9-2', 'Β 9-3', 'Β 9-4', 'Β 9-5', 'Β 9-6',
];

export const B_SERIES_ROWS = [
  { rowName: 'Τομέας 1', prefix: 'Β 1', stations: ['Β 1-1', 'Β 1-2', 'Β 1-3', 'Β 1-4', 'Β 1-5', 'Β 1-6'] },
  { rowName: 'Τομέας 2', prefix: 'Β 2', stations: ['Β 2-1', 'Β 2-2', 'Β 2-3', 'Β 2-4', 'Β 2-5', 'Β 2-6'] },
  { rowName: 'Τομέας 3', prefix: 'Β 3', stations: ['Β 3-1', 'Β 3-2', 'Β 3-3', 'Β 3-4', 'Β 3-5', 'Β 3-6'] },
  { rowName: 'Τομέας 4', prefix: 'Β 4', stations: ['Β 4-1', 'Β 4-2', 'Β 4-3', 'Β 4-4', 'Β 4-5', 'Β 4-6'] },
  { rowName: 'Τομέας 5', prefix: 'Β 5', stations: ['Β 5-1', 'Β 5-2', 'Β 5-3', 'Β 5-4', 'Β 5-5', 'Β 5-6'] },
  { rowName: 'Τομέας 6', prefix: 'Β 6', stations: ['Β 6-1', 'Β 6-2', 'Β 6-3', 'Β 6-4', 'Β 6-5', 'Β 6-6'] },
  { rowName: 'Τομέας 7', prefix: 'Β 7', stations: ['Β 7-1', 'Β 7-2', 'Β 7-3', 'Β 7-4', 'Β 7-5', 'Β 7-6'] },
  { rowName: 'Τομέας 8', prefix: 'Β 8', stations: ['Β 8-1', 'Β 8-2', 'Β 8-3', 'Β 8-4', 'Β 8-5', 'Β 8-6'] },
  { rowName: 'Τομέας 9', prefix: 'Β 9', stations: ['Β 9-1', 'Β 9-2', 'Β 9-3', 'Β 9-4', 'Β 9-5', 'Β 9-6'] },
];

// E' Kentro does not have its own stations; patrol cars are Series A and Series B operating in any center
export const ALL_E_KENTRO_STATIONS: string[] = [];

// Default Active Stations Sets
export const DEFAULT_A_KENTRO = [
  'Α 2-1', 'Α 2-2', 'Α 3-1', 'Α 3-2',
  'Α 4-1', 'Α 5-1', 'Α 5-2', 'Α 6-1', 'Α 7-1', 'Α 8-1', 'Α 9-1'
];

export const DEFAULT_B_KENTRO = [
  'Β 1-2', 'Β 1-3', 'Β 2-1', 'Β 2-2', 'Β 3-1', 'Β 4-1', 'Β 5-2', 'Β 6-1',
  'Β 7-1', 'Β 8-1', 'Β 9-1'
];

export const DEFAULT_E_KENTRO: string[] = [];

export const DEFAULT_A_KENTROS = DEFAULT_A_KENTRO;
export const DEFAULT_B_KENTROS = DEFAULT_B_KENTRO;
export const DEFAULT_E_KENTROS = DEFAULT_E_KENTRO;

export const ALL_AVAILABLE_STATIONS: string[] = Array.from(new Set([
  ...ALL_A_KENTRO_STATIONS,
  ...SPECIAL_A_STATIONS,
  ...ALL_B_KENTRO_STATIONS,
]));

// Fixed Posts (Ακίνητοι Στόχοι)
export interface AkinhtoTargetItem {
  id: string;
  label: string;
  assignedCode: string;
  isActive: boolean;
  crewCount: number;
}

export const INITIAL_AKINHTA_TARGETS: AkinhtoTargetItem[] = [
  { id: 'TARGET_1', label: 'ΠΡΕΣΒΕΙΑ Η.Π.Α. - ΓΕΛΩΝΟΣ ΚΑΙ ΚΟΚΚΑΛΗ', assignedCode: '', isActive: true, crewCount: 2 },
  { id: 'TARGET_2', label: 'ΠΡΕΣΒΕΙΑ ΗΠΑ - ΔΟΡΥΛΑΙΟΥ ΚΑΙ ΜΑΚΕΔΟΝΩΝ', assignedCode: '', isActive: true, crewCount: 2 },
  { id: 'TARGET_3', label: 'ΟΙΚΙΑ ΠΡΕΣΒΗ Η.Π.Α.', assignedCode: '', isActive: true, crewCount: 2 },
  { id: 'TARGET_4', label: 'ΗΟΥΣ 100', assignedCode: '', isActive: false, crewCount: 2 },
];

export const ALL_AKINHTA_TARGETS = INITIAL_AKINHTA_TARGETS;

export const DEFAULT_AKINHTA = [
  { code: '', label: 'ΠΡΕΣΒΕΙΑ Η.Π.Α. - ΓΕΛΩΝΟΣ ΚΑΙ ΚΟΚΚΑΛΗ', crewCount: 2 },
  { code: '', label: 'ΠΡΕΣΒΕΙΑ ΗΠΑ - ΔΟΡΥΛΑΙΟΥ ΚΑΙ ΜΑΚΕΔΟΝΩΝ', crewCount: 2 },
  { code: '', label: 'ΟΙΚΙΑ ΠΡΕΣΒΗ Η.Π.Α.', crewCount: 2 },
];

export const ALL_PRECONFIGURED_AKINHTA = [
  { code: '', label: 'ΠΡΕΣΒΕΙΑ Η.Π.Α. - ΓΕΛΩΝΟΣ ΚΑΙ ΚΟΚΚΑΛΗ', crewCount: 2 },
  { code: '', label: 'ΠΡΕΣΒΕΙΑ ΗΠΑ - ΔΟΡΥΛΑΙΟΥ ΚΑΙ ΜΑΚΕΔΟΝΩΝ', crewCount: 2 },
  { code: '', label: 'ΟΙΚΙΑ ΠΡΕΣΒΗ Η.Π.Α.', crewCount: 2 },
  { code: '', label: 'ΗΟΥΣ 100', crewCount: 2 },
];

export const POLICE_SERVICE_TYPES = [
  { id: 'Α.Τ.', label: 'Α.Τ. (Αστυνομικό Τμήμα)', desc: 'Αστυνομικό Τμήμα' },
  { id: 'Τ.Δ.Ε.Ε.', label: 'Τ.Δ.Ε.Ε. (Τμ. Δίωξης & Εξιχνίασης Εγκλημάτων)', desc: 'Πρώην Τ.Α.' },
  { id: 'Τ.Τ.', label: 'Τ.Τ. (Τμήμα Τροχαίας)', desc: 'Τροχαία' },
  { id: 'ΥΠ/ΝΣΗ', label: 'ΥΠ/ΝΣΗ (Υποδιεύθυνση)', desc: 'Υποδιεύθυνση Ασφάλειας / Δίωξης / Τροχαίας' },
  { id: 'Γ.Ε.Β.', label: 'Γ.Ε.Β. (Γραφείο Ενδοοικογενειακής Βίας)', desc: 'Γραφείο Ενδοοικογενειακής Βίας' },
] as const;

export const POLICE_TDEE = [
  'Τ.Δ.Ε.Ε. ΑΓΙΟΥ ΔΗΜΗΤΡΙΟΥ',
  'Τ.Δ.Ε.Ε. ΑΓΙΟΥ ΠΑΝΤΕΛΕΗΜΟΝΑ',
  'Τ.Δ.Ε.Ε. ΑΚΡΟΠΟΛΕΩΣ',
  'Τ.Δ.Ε.Ε. ΑΜΠΕΛΟΚΗΠΩΝ',
  'Τ.Δ.Ε.Ε. ΒΥΡΩΝΑ',
  'Τ.Δ.Ε.Ε. ΓΑΛΑΤΣΙΟΥ',
  'Τ.Δ.Ε.Ε. ΔΑΦΝΗΣ - ΥΜΗΤΤΟΥ',
  'Τ.Δ.Ε.Ε. ΕΞΑΡΧΕΙΩΝ',
  'Τ.Δ.Ε.Ε. ΖΩΓΡΑΦΟΥ',
  'Τ.Δ.Ε.Ε. ΚΑΙΣΑΡΙΑΝΗΣ',
  'Τ.Δ.Ε.Ε. ΚΑΛΛΙΘΕΑΣ',
  'Τ.Δ.Ε.Ε. ΚΟΛΩΝΟΥ',
  'Τ.Δ.Ε.Ε. ΚΥΨΕΛΗΣ',
  'Τ.Δ.Ε.Ε. ΝΕΑΣ ΣΜΥΡΝΗΣ',
  'Τ.Δ.Ε.Ε. ΟΜΟΝΟΙΑΣ',
  'Τ.Δ.Ε.Ε. ΠΑΓΚΡΑΤΙΟΥ',
  'Τ.Δ.Ε.Ε. ΠΑΛΑΙΟΥ ΦΑΛΗΡΟΥ',
  'Τ.Δ.Ε.Ε. ΠΑΤΗΣΙΩΝ',
  'Τ.Δ.Ε.Ε. ΣΥΝΤΑΓΜΑΤΟΣ',
  'Τ.Δ.Ε.Ε. ΑΓΙΑΣ ΠΑΡΑΣΚΕΥΗΣ',
  'Τ.Δ.Ε.Ε. ΑΜΑΡΟΥΣΙΟΥ',
  'Τ.Δ.Ε.Ε. ΑΥΛΩΝΟΣ',
  'Τ.Δ.Ε.Ε. ΒΡΙΛΗΣΣΙΩΝ',
  'Τ.Δ.Ε.Ε. ΔΙΟΝΥΣΟΥ',
  'Τ.Δ.Ε.Ε. ΚΗΦΙΣΙΑΣ',
  'Τ.Δ.Ε.Ε. ΜΑΡΑΘΩΝΟΣ',
  'Τ.Δ.Ε.Ε. ΜΕΤΑΜΟΡΦΩΣΗΣ',
  'Τ.Δ.Ε.Ε. ΝΕΑΣ ΙΩΝΙΑΣ',
  'Τ.Δ.Ε.Ε. ΝΕΑΣ ΦΙΛΑΔΕΛΦΕΙΑΣ - ΝΕΑΣ ΧΑΛΚΗΔΟΝΑΣ',
  'Τ.Δ.Ε.Ε. Ο.Α.Κ.Α.',
  'Τ.Δ.Ε.Ε. ΠΑΙΑΝΙΑΣ',
  'Τ.Δ.Ε.Ε. ΠΑΛΛΗΝΗΣ',
  'Τ.Δ.Ε.Ε. ΠΑΠΑΓΟΥ - ΧΟΛΑΡΓΟΥ',
  'Τ.Δ.Ε.Ε. ΠΕΝΤΕΛΗΣ',
  'Τ.Δ.Ε.Ε. ΠΕΥΚΗΣ - ΛΥΚΟΒΡΥΣΗΣ',
  'Τ.Δ.Ε.Ε. ΡΑΦΗΝΑΣ - ΠΙΚΕΡΜΙΟΥ',
  'Τ.Δ.Ε.Ε. ΣΠΑΤΩΝ - ΑΡΤΕΜΙΔΟΣ',
  'Τ.Δ.Ε.Ε. ΦΙΛΟΘΕΗΣ - ΨΥΧΙΚΟΥ',
  'Τ.Δ.Ε.Ε. ΧΑΛΑΝΔΡΙΟΥ',
  'Τ.Δ.Ε.Ε. ΩΡΩΠΟΥ',
  'Τ.Δ.Ε.Ε. ΑΛΙΜΟΥ',
  'Τ.Δ.Ε.Ε. ΣΑΡΩΝΙΚΟΥ',
  'Τ.Δ.Ε.Ε. ΕΛΛΗΝΙΚΟΥ - ΑΡΓΥΡΟΥΠΟΛΗΣ',
  'Τ.Δ.Ε.Ε. ΒΑΡΗΣ - ΒΟΥΛΑΣ - ΒΟΥΛΙΑΓΜΕΝΗΣ',
  'Τ.Δ.Ε.Ε. ΓΛΥΦΑΔΑΣ',
  'Τ.Δ.Ε.Ε. ΗΛΙΟΥΠΟΛΗΣ',
  'Τ.Δ.Ε.Ε. ΚΑΛΥΒΙΩΝ',
  'Τ.Δ.Ε.Ε. ΚΕΡΑΤΕΑΣ',
  'Τ.Δ.Ε.Ε. ΚΡΩΠΙΑΣ',
  'Τ.Δ.Ε.Ε. ΛΑΥΡΕΩΤΙΚΗΣ',
  'Τ.Δ.Ε.Ε. ΜΑΡΚΟΠΟΥΛΟΥ - ΜΕΣΟΓΑΙΑΣ',
  'Τ.Δ.Ε.Ε. ΑΓΙΩΝ ΑΝΑΡΓΥΡΩΝ',
  'Τ.Δ.Ε.Ε. ΚΑΜΑΤΕΡΟΥ',
  'Τ.Δ.Ε.Ε. ΑΓΙΑΣ ΒΑΡΒΑΡΑΣ',
  'Τ.Δ.Ε.Ε. ΑΙΓΑΛΕΩ',
  'Τ.Δ.Ε.Ε. ΑΣΠΡΟΠΥΡΓΟΥ',
  'Α\' Τ.Δ.Ε.Ε. ΑΧΑΡΝΩΝ',
  'Β\' Τ.Δ.Ε.Ε. ΑΧΑΡΝΩΝ - ΟΛΥΜΠΙΑΚΟΥ ΧΩΡΙΟΥ',
  'Τ.Δ.Ε.Ε. ΕΛΕΥΣΙΝΑΣ',
  'Τ.Δ.Ε.Ε. ΖΕΦΥΡΙΟΥ',
  'Τ.Δ.Ε.Ε. ΙΛΙΟΥ',
  'Τ.Δ.Ε.Ε. ΜΑΝΔΡΑΣ - ΕΙΔΥΛΛΙΑΣ',
  'Τ.Δ.Ε.Ε. ΜΕΓΑΡΕΩΝ',
  'Α\' Τ.Δ.Ε.Ε. ΠΕΡΙΣΤΕΡΙΟΥ',
  'Β\' Τ.Δ.Ε.Ε. ΠΕΡΙΣΤΕΡΙΟΥ',
  'Τ.Δ.Ε.Ε. ΠΕΤΡΟΥΠΟΛΗΣ',
  'Τ.Δ.Ε.Ε. ΦΥΛΗΣ',
  'Τ.Δ.Ε.Ε. ΧΑΪΔΑΡΙΟΥ',
  'Τ.Δ.Ε.Ε. ΑΓΙΟΥ ΙΩΑΝΝΗ ΡΕΝΤΗ',
  'Τ.Δ.Ε.Ε. ΚΕΡΑΤΣΙΝΙΟΥ - ΔΡΑΠΕΤΣΩΝΑΣ',
  'Τ.Δ.Ε.Ε. ΚΟΡΥΔΑΛΛΟΥ',
  'Τ.Δ.Ε.Ε. ΜΟΣΧΑΤΟΥ - ΤΑΥΡΟΥ',
  'Τ.Δ.Ε.Ε. ΝΙΚΑΙΑΣ',
  'Τ.Δ.Ε.Ε. ΔΗΜΟΤΙΚΟΥ ΘΕΑΤΡΟΥ',
  'Τ.Δ.Ε.Ε. ΚΑΜΙΝΙΩΝ - ΝΕΟΥ ΦΑΛΗΡΟΥ',
  'Τ.Δ.Ε.Ε. ΠΕΡΑΜΑΤΟΣ',
];

export const POLICE_AT = [
  'Α.Τ. ΑΓΙΟΥ ΔΗΜΗΤΡΙΟΥ',
  'Α.Τ. ΑΓΙΟΥ ΠΑΝΤΕΛΕΗΜΟΝΑ',
  'Α.Τ. ΑΚΡΟΠΟΛΕΩΣ',
  'Α.Τ. ΑΜΠΕΛΟΚΗΠΩΝ',
  'Α.Τ. ΒΥΡΩΝΑ',
  'Α.Τ. ΓΑΛΑΤΣΙΟΥ',
  'Α.Τ. ΔΑΦΝΗΣ - ΥΜΗΤΤΟΥ',
  'Α.Τ. ΕΞΑΡΧΕΙΩΝ',
  'Α.Τ. ΖΩΓΡΑΦΟΥ',
  'Α.Τ. ΚΑΙΣΑΡΙΑΝΗΣ',
  'Α.Τ. ΚΑΛΛΙΘΕΑΣ',
  'Α.Τ. ΚΟΛΩΝΟΥ',
  'Α.Τ. ΚΥΨΕΛΗΣ',
  'Α.Τ. ΝΕΑΣ ΣΜΥΡΝΗΣ',
  'Α.Τ. ΟΜΟΝΟΙΑΣ',
  'Α.Τ. ΠΑΓΚΡΑΤΙΟΥ',
  'Α.Τ. ΠΑΛΑΙΟΥ ΦΑΛΗΡΟΥ',
  'Α.Τ. ΠΑΤΗΣΙΩΝ',
  'Α.Τ. ΣΥΝΤΑΓΜΑΤΟΣ',
  'Α.Τ. ΑΓΙΑΣ ΠΑΡΑΣΚΕΥΗΣ',
  'Α.Τ. ΑΜΑΡΟΥΣΙΟΥ',
  'Α.Τ. ΑΥΛΩΝΟΣ',
  'Α.Τ. ΒΡΙΛΗΣΣΙΩΝ',
  'Α.Τ. ΔΙΟΝΥΣΟΥ',
  'Α.Τ. ΚΗΦΙΣΙΑΣ',
  'Α.Τ. ΜΑΡΑΘΩΝΟΣ',
  'Α.Τ. ΜΕΤΑΜΟΡΦΩΣΗΣ',
  'Α.Τ. ΝΕΑΣ ΙΩΝΙΑΣ',
  'Α.Τ. ΝΕΑΣ ΦΙΛΑΔΕΛΦΕΙΑΣ - ΝΕΑΣ ΧΑΛΚΗΔΟΝΑΣ',
  'Α.Τ. Ο.Α.Κ.Α.',
  'Α.Τ. ΠΑΙΑΝΙΑΣ',
  'Α.Τ. ΠΑΛΛΗΝΗΣ',
  'Α.Τ. ΠΑΠΑΓΟΥ - ΧΟΛΑΡΓΟΥ',
  'Α.Τ. ΠΕΝΤΕΛΗΣ',
  'Α.Τ. ΠΕΥΚΗΣ - ΛΥΚΟΒΡΥΣΗΣ',
  'Α.Τ. ΡΑΦΗΝΑΣ - ΠΙΚΕΡΜΙΟΥ',
  'Α.Τ. ΣΠΑΤΩΝ - ΑΡΤΕΜΙΔΟΣ',
  'Α.Τ. ΦΙΛΟΘΕΗΣ - ΨΥΧΙΚΟΥ',
  'Α.Τ. ΧΑΛΑΝΔΡΙΟΥ',
  'Α.Τ. ΩΡΩΠΟΥ',
  'Α.Τ. ΑΛΙΜΟΥ',
  'Α.Τ. ΣΑΡΩΝΙΚΟΥ',
  'Α.Τ. ΕΛΛΗΝΙΚΟΥ - ΑΡΓΥΡΟΥΠΟΛΗΣ',
  'Α.Τ. ΒΑΡΗΣ - ΒΟΥΛΑΣ - ΒΟΥΛΙΑΓΜΕΝΗΣ',
  'Α.Τ. ΓΛΥΦΑΔΑΣ',
  'Α.Τ. ΗΛΙΟΥΠΟΛΗΣ',
  'ΑΣΤΥΝΟΜΙΚΟΣ ΣΤΑΘΜΟΣ ΚΑΛΥΒΙΩΝ',
  'Α.Τ. ΚΕΡΑΤΕΑΣ',
  'Α.Τ. ΚΡΩΠΙΑΣ',
  'Α.Τ. ΛΑΥΡΕΩΤΙΚΗΣ',
  'ΑΣΤΥΝΟΜΙΚΟΣ ΣΤΑΘΜΟΣ ΣΟΥΝΙΟΥ Π.Χ.Δ.',
  'Α.Τ. ΜΑΡΚΟΠΟΥΛΟΥ - ΜΕΣΟΓΑΙΑΣ',
  'ΑΣΤΥΝΟΜΙΚΟΣ ΣΤΑΘΜΟΣ ΠΟΡΤΟ ΡΑΦΤΗ',
  'Α.Τ. ΑΓΙΩΝ ΑΝΑΡΓΥΡΩΝ',
  'Α.Τ. ΚΑΜΑΤΕΡΟΥ',
  'Α.Τ. ΑΓΙΑΣ ΒΑΡΒΑΡΑΣ',
  'Α.Τ. ΑΙΓΑΛΕΩ',
  'Α.Τ. ΑΣΠΡΟΠΥΡΓΟΥ',
  'Α\' Α.Τ. ΑΧΑΡΝΩΝ',
  'Β\' Α.Τ. ΑΧΑΡΝΩΝ - ΟΛΥΜΠΙΑΚΟΥ ΧΩΡΙΟΥ',
  'ΑΣΤΥΝΟΜΙΚΟΣ ΣΤΑΘΜΟΣ ΘΡΑΚΟΜΑΚΕΔΟΝΩΝ',
  'Α.Τ. ΕΛΕΥΣΙΝΑΣ',
  'Α.Τ. ΖΕΦΥΡΙΟΥ',
  'Α.Τ. ΙΛΙΟΥ',
  'Α.Τ. ΜΑΝΔΡΑΣ - ΕΙΔΥΛΛΙΑΣ',
  'ΑΣΤΥΝΟΜΙΚΟΣ ΣΤΑΘΜΟΣ ΒΙΛΙΩΝ',
  'Α.Τ. ΜΕΓΑΡΕΩΝ',
  'ΑΣΤΥΝΟΜΙΚΟΣ ΣΤΑΘΜΟΣ Ν. ΠΕΡΑΜΟΥ',
  'Α\' Α.Τ. ΠΕΡΙΣΤΕΡΙΟΥ',
  'Β\' Α.Τ. ΠΕΡΙΣΤΕΡΙΟΥ',
  'Α.Τ. ΠΕΤΡΟΥΠΟΛΗΣ',
  'Α.Τ. ΦΥΛΗΣ',
  'Α.Τ. ΧΑΪΔΑΡΙΟΥ',
  'Α.Τ. ΑΓΙΟΥ ΙΩΑΝΝΗ ΡΕΝΤΗ',
  'Α.Τ. ΚΕΡΑΤΣΙΝΙΟΥ - ΔΡΑΠΕΤΣΩΝΑΣ',
  'Α.Τ. ΚΟΡΥΔΑΛΛΟΥ',
  'Α.Τ. ΜΟΣΧΑΤΟΥ - ΤΑΥΡΟΥ',
  'Α.Τ. ΝΙΚΑΙΑΣ',
  'Α.Τ. ΔΗΜΟΤΙΚΟΥ ΘΕΑΤΡΟΥ',
  'Α.Τ. ΚΑΜΙΝΙΩΝ - ΝΕΟΥ ΦΑΛΗΡΟΥ',
  'Α.Τ. ΠΕΡΑΜΑΤΟΣ',
];

export const POLICE_AREAS = [
  'ΑΓΙΟΥ ΔΗΜΗΤΡΙΟΥ',
  'ΑΓΙΟΥ ΠΑΝΤΕΛΕΗΜΟΝΑ',
  'ΑΚΡΟΠΟΛΕΩΣ',
  'ΑΜΠΕΛΟΚΗΠΩΝ',
  'ΒΥΡΩΝΑ',
  'ΓΑΛΑΤΣΙΟΥ',
  'ΔΑΦΝΗΣ - ΥΜΗΤΤΟΥ',
  'ΕΞΑΡΧΕΙΩΝ',
  'ΖΩΓΡΑΦΟΥ',
  'ΚΑΙΣΑΡΙΑΝΗΣ',
  'ΚΑΛΛΙΘΕΑΣ',
  'ΚΟΛΩΝΟΥ',
  'ΚΥΨΕΛΗΣ',
  'ΝΕΑΣ ΣΜΥΡΝΗΣ',
  'ΟΜΟΝΟΙΑΣ',
  'ΠΑΓΚΡΑΤΙΟΥ',
  'ΠΑΛΑΙΟΥ ΦΑΛΗΡΟΥ',
  'ΠΑΤΗΣΙΩΝ',
  'ΣΥΝΤΑΓΜΑΤΟΣ',
  'ΑΓΙΑΣ ΠΑΡΑΣΚΕΥΗΣ',
  'ΑΜΑΡΟΥΣΙΟΥ',
  'ΑΥΛΩΝΟΣ',
  'ΒΡΙΛΗΣΣΙΩΝ',
  'ΔΙΟΝΥΣΟΥ',
  'ΚΗΦΙΣΙΑΣ',
  'ΜΑΡΑΘΩΝΟΣ',
  'ΜΕΤΑΜΟΡΦΩΣΗΣ',
  'ΝΕΑΣ ΙΩΝΙΑΣ',
  'ΝΕΑΣ ΦΙΛΑΔΕΛΦΕΙΑΣ - ΝΕΑΣ ΧΑΛΚΗΔΟΝΑΣ',
  'Ο.Α.Κ.Α.',
  'ΠΑΙΑΝΙΑΣ',
  'ΠΑΛΛΗΝΗΣ',
  'ΠΑΠΑΓΟΥ - ΧΟΛΑΡΓΟΥ',
  'ΠΕΝΤΕΛΗΣ',
  'ΠΕΥΚΗΣ - ΛΥΚΟΒΡΥΣΗΣ',
  'ΡΑΦΗΝΑΣ - ΠΙΚΕΡΜΙΟΥ',
  'ΣΠΑΤΩΝ - ΑΡΤΕΜΙΔΟΣ',
  'ΦΙΛΟΘΕΗΣ - ΨΥΧΙΚΟΥ',
  'ΧΑΛΑΝΔΡΙΟΥ',
  'ΩΡΩΠΟΥ',
  'ΑΛΙΜΟΥ',
  'ΣΑΡΩΝΙΚΟΥ',
  'ΕΛΛΗΝΙΚΟΥ - ΑΡΓΥΡΟΥΠΟΛΗΣ',
  'ΒΑΡΗΣ - ΒΟΥΛΑΣ - ΒΟΥΛΙΑΓΜΕΝΗΣ',
  'ΓΛΥΦΑΔΑΣ',
  'ΗΛΙΟΥΠΟΛΗΣ',
  'ΚΑΛΥΒΙΩΝ',
  'ΚΕΡΑΤΕΑΣ',
  'ΚΡΩΠΙΑΣ',
  'ΛΑΥΡΕΩΤΙΚΗΣ',
  'ΜΑΡΚΟΠΟΥΛΟΥ - ΜΕΣΟΓΑΙΑΣ',
  'ΑΓΙΩΝ ΑΝΑΡΓΥΡΩΝ',
  'ΚΑΜΑΤΕΡΟΥ',
  'ΑΓΙΑΣ ΒΑΡΒΑΡΑΣ',
  'ΑΙΓΑΛΕΩ',
  'ΑΣΠΡΟΠΥΡΓΟΥ',
  'ΑΧΑΡΝΩΝ',
  'ΕΛΕΥΣΙΝΑΣ',
  'ΖΕΦΥΡΙΟΥ',
  'ΙΛΙΟΥ',
  'ΜΑΝΔΡΑΣ - ΕΙΔΥΛΛΙΑΣ',
  'ΜΕΓΑΡΕΩΝ',
  'ΠΕΡΙΣΤΕΡΙΟΥ',
  'ΠΕΤΡΟΥΠΟΛΗΣ',
  'ΦΥΛΗΣ',
  'ΧΑΪΔΑΡΙΟΥ',
  'ΑΓΙΟΥ ΙΩΑΝΝΗ ΡΕΝΤΗ',
  'ΚΕΡΑΤΣΙΝΙΟΥ - ΔΡΑΠΕΤΣΩΝΑΣ',
  'ΚΟΡΥΔΑΛΛΟΥ',
  'ΜΟΣΧΑΤΟΥ - ΤΑΥΡΟΥ',
  'ΝΙΚΑΙΑΣ',
  'ΔΗΜΟΤΙΚΟΥ ΘΕΑΤΡΟΥ',
  'ΚΑΜΙΝΙΩΝ - ΝΕΟΥ ΦΑΛΗΡΟΥ',
  'ΠΕΡΑΜΑΤΟΣ',
];

export const POLICE_YPODIEFTHYNSEIS = [
  'ΥΠΟΔ/ΝΣΗ ΤΡΟΧΑΙΑΣ ΑΘΗΝΩΝ',
  'ΥΠ/ΝΣΗ ΔΙΩΞΗΣ & ΕΞΙΧΝΙΑΣΗΣ ΕΓΚΛΗΜΑΤΩΝ ΑΘΗΝΩΝ',
  'ΥΠ/ΝΣΗ ΔΙΩΞΗΣ & ΕΞΙΧΝΙΑΣΗΣ ΕΓΚΛΗΜΑΤΩΝ Β/Α ΑΤΤΙΚΗΣ',
  'ΥΠ/ΝΣΗ ΔΙΩΞΗΣ & ΕΞΙΧΝΙΑΣΗΣ ΕΓΚΛΗΜΑΤΩΝ ΔΥΤΙΚΗΣ ΑΤΤΙΚΗΣ',
  'ΥΠ/ΝΣΗ ΔΙΩΞΗΣ & ΕΞΙΧΝΙΑΣΗΣ ΕΓΚΛΗΜΑΤΩΝ Ν/Α ΑΤΤΙΚΗΣ',
  'ΥΠ/ΝΣΗ ΔΙΩΞΗΣ & ΕΞΙΧΝΙΑΣΗΣ ΕΓΚΛΗΜΑΤΩΝ ΠΕΙΡΑΙΑ',
  'ΥΠ/ΝΣΗ ΔΙΩΞΗΣ ΝΑΡΚΩΤΙΚΩΝ',
  'ΥΠ/ΝΣΗ ΑΝΤΙΜΕΤΩΠΙΣΗΣ ΟΡΓΑΝΩΜΕΝΟΥ ΕΓΚΛΗΜΑΤΟΣ',
  'ΥΠ/ΝΣΗ ΚΡΑΤΙΚΗΣ ΑΣΦΑΛΕΙΑΣ',
  'ΥΠ/ΝΣΗ ΠΡΟΣΤΑΣΙΑΣ ΑΝΗΛΙΚΩΝ',
  'ΥΠ/ΝΣΗ ΑΝΤΙΜΕΤΩΠΙΣΗΣ ΒΙΑΣ ΣΤΟΥΣ ΑΘΛΗΤΙΚΟΥΣ ΧΩΡΟΥΣ',
  'ΥΠ/ΝΣΗ ΑΛΛΟΔΑΠΩΝ ΑΘΗΝΩΝ',
  'ΥΠ/ΝΣΗ ΑΛΛΟΔΑΠΩΝ ΔΥΤΙΚΗΣ ΑΤΤΙΚΗΣ',
  'ΥΠ/ΝΣΗ ΑΛΛΟΔΑΠΩΝ Ν/Α ΑΤΤΙΚΗΣ',
  'ΥΠ/ΝΣΗ ΑΛΛΟΔΑΠΩΝ Β/Α ΑΤΤΙΚΗΣ',
  'ΥΠ/ΝΣΗ ΑΛΛΟΔΑΠΩΝ ΠΕΙΡΑΙΑ',
  'ΥΠ/ΝΣΗ ΠΕΡΙΠΟΛΙΩΝ ΑΘΗΝΩΝ',
  'ΥΠ/ΝΣΗ ΑΣΤΥΝΟΜΙΚΩΝ ΕΠΙΧΕΙΡΗΣΕΩΝ ΑΤΤΙΚΗΣ',
  'ΥΠ/ΝΣΗ ΕΠΙΧΕΙΡΗΣΙΑΚΗΣ ΔΡΑΣΗΣ',
  'Δ.Α.Ε.Ε.Β. (Αντιτρομοκρατική)',
];

export const POLICE_TROXAIA = [
  'Α\' Τ.Τ. ΑΥΤΟΚΙΝΗΤΟΔΡΟΜΩΝ Π.Α.Θ.Ε. ΑΤΤΙΚΗΣ',
  'Β\' Τ.Τ. ΑΥΤΟΚΙΝΗΤΟΔΡΟΜΩΝ Π.Α.Θ.Ε. ΑΤΤΙΚΗΣ',
  'Α\' Τ.Τ. Β/Α ΑΤΤΙΚΗΣ',
  'Β\' Τ.Τ. Β/Α ΑΤΤΙΚΗΣ',
  'Γ\' Τ.Τ. Β/Α ΑΤΤΙΚΗΣ',
  'Τ.Τ. ΑΤΤΙΚΗΣ ΟΔΟΥ',
  'Α\' Τ.Τ. ΔΥΤΙΚΗΣ ΑΤΤΙΚΗΣ',
  'Β\' Τ.Τ. ΔΥΤΙΚΗΣ ΑΤΤΙΚΗΣ',
  'Γ\' Τ.Τ. ΔΥΤΙΚΗΣ ΑΤΤΙΚΗΣ',
  'Α\' Τ.Τ. Ν/Α ΑΤΤΙΚΗΣ',
  'Β\' Τ.Τ. Ν/Α ΑΤΤΙΚΗΣ',
  'Τ.Τ. ΚΑΛΛΙΘΕΑΣ',
  'Α\' Τ.Τ. ΠΕΙΡΑΙΑ',
  'Β\' Τ.Τ. ΠΕΙΡΑΙΑ',
  'Γ\' Τ.Τ. ΠΕΙΡΑΙΑ',
  'ΣΤΑΘΜΟΣ ΤΡΟΧΑΙΑΣ ΠΕΡΑΜΑΤΟΣ',
];

export const POLICE_GEV = [
  'ΓΡ. ΕΝΔ. ΒΙΑΣ Α\' ΑΧΑΡΝΩΝ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ ΚΗΦΙΣΙΑΣ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ ΑΓ. ΠΑΡΑΣΚΕΥΗΣ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ Β\' ΠΕΡΙΣΤΕΡΙΟΥ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ ΑΓ. ΠΑΝΤ/ΜΟΝΑ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ ΟΜΟΝΟΙΑΣ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ ΚΑΛΛΙΘΕΑΣ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ ΝΙΚΑΙΑΣ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ ΑΛΙΜΟΥ',
  'ΓΡ. ΕΝΔ. ΒΙΑΣ ΔΗΜ. ΘΕΑΤΡΟΥ',
];

// Πλήρης λίστα όλων των Τμημάτων με Τ.Δ.Ε.Ε., Α.Τ., ΥΠ/ΝΣΗ, Τ.Τ., Γ.Ε.Β.
export const POLICE_DEPARTMENTS = [
  ...POLICE_TDEE,
  ...POLICE_AT,
  ...POLICE_YPODIEFTHYNSEIS,
  ...POLICE_TROXAIA,
  ...POLICE_GEV,
];

// Οι 6 επίσημες κατηγορίες Αυτοφώρων για τον πίνακα Απόδοσης
export type AutoforoPerformanceCategoryKey =
  | 'syllipseisListia'
  | 'syllipseisArpagiTsantas'
  | 'syllipseisOpla'
  | 'syllipseisNarkotika'
  | 'syllipseisKlopesDiarrixeis'
  | 'syllipseisLoipaAdikimata';

export interface OfficialAutoforoCategory {
  key: AutoforoPerformanceCategoryKey;
  id: string;
  label: string; // 'Για ληστεία', 'Για αρπαγή τσάντας', 'Για κατοχή όπλων κ.τ.λ.π.', 'Για κατοχή ναρκωτικών', 'Για κλοπές-διαρρήξεις', 'Για λοιπά αυτόφωρα'
  shortLabel: string;
  description: string;
  examples: string[];
}

export const OFFICIAL_AUTOFORO_CATEGORIES: OfficialAutoforoCategory[] = [
  {
    key: 'syllipseisListia',
    id: 'ΛΗΣΤΕΙΑ',
    label: 'Για ληστεία',
    shortLabel: 'Ληστεία',
    description: 'Ληστεία με χρήση σωματικής βίας, με χρήση όπλου, ληστρική, απόπειρα ληστείας',
    examples: ['ΛΗΣΤΕΙΑ', 'ΛΗΣΤΕΙΑ ΜΕ ΧΡΗΣΗ ΣΩΜΑΤΙΚΗΣ ΒΙΑΣ', 'ΜΕ ΧΡΗΣΗ ΟΠΛΟΥ', 'ΛΗΣΤΡΙΚΗ', 'ΑΠΟΠΕΙΡΑ ΛΗΣΤΕΙΑΣ'],
  },
  {
    key: 'syllipseisArpagiTsantas',
    id: 'ΑΡΠΑΓΗ_ΤΣΑΝΤΑΣ',
    label: 'Για αρπαγή τσάντας',
    shortLabel: 'Αρπαγή Τσάντας',
    description: 'Αρπαγή τσάντας / τσαντών',
    examples: ['ΑΡΠΑΓΗ ΤΣΑΝΤΑΣ', 'ΑΡΠΑΓΗ ΤΣΑΝΤΩΝ'],
  },
  {
    key: 'syllipseisOpla',
    id: 'ΟΠΛΑ',
    label: 'Για κατοχή όπλων κ.τ.λ.π.',
    shortLabel: 'Περί Όπλων',
    description: 'Περί όπλων, Ν. 2168/1993, οπλοκατοχή, μαχαίρι, σιδηρογροθιά, γκλοπ',
    examples: ['ΠΕΡΙ ΟΠΛΩΝ', 'Ν. 2168/1993', 'ΟΠΛΟΚΑΤΟΧΗ', 'ΜΑΧΑΙΡΙ', 'ΣΙΔΗΡΟΓΡΟΘΙΑ', 'ΓΚΛΟΠ'],
  },
  {
    key: 'syllipseisNarkotika',
    id: 'ΝΑΡΚΩΤΙΚΑ',
    label: 'Για κατοχή ναρκωτικών',
    shortLabel: 'Ναρκωτικά',
    description: 'Ν. 4139/2013, περί ναρκωτικών, κάνναβη, κοκαΐνη, ηρωίνη, χασίς',
    examples: ['ΠΕΡΙ ΝΑΡΚΩΤΙΚΩΝ', 'Ν. 4139/2013', 'ΚΑΝΝΑΒΗ', 'ΚΟΚΑΙΝΗ', 'ΗΡΩΙΝΗ', 'ΧΑΣΙΣ'],
  },
  {
    key: 'syllipseisKlopesDiarrixeis',
    id: 'ΚΛΟΠΕΣ_ΔΙΑΡΡΗΞΕΙΣ',
    label: 'Για κλοπές-διαρρήξεις',
    shortLabel: 'Κλοπές / Διαρρήξεις',
    description: 'Απόπειρα κλοπής, κλοπή, διάρρηξη, απόπειρα διάρρηξης, κλοπή τροχοφόρου',
    examples: ['ΚΛΟΠΗ', 'ΔΙΑΡΡΗΞΗ', 'ΑΠΟΠΕΙΡΑ ΔΙΑΡΡΗΞΗΣ', 'ΑΠΟΠΕΙΡΑ ΚΛΟΠΗΣ', 'ΚΛΟΠΗ ΤΡΟΧΟΦΟΡΟΥ'],
  },
  {
    key: 'syllipseisLoipaAdikimata',
    id: 'ΛΟΙΠΑ',
    label: 'Για λοιπά αυτόφωρα',
    shortLabel: 'Λοιπά Αυτόφωρα',
    description: 'Απείθεια, βία κατά υπαλλήλων, ενδοοικογενειακή βία, πλαστογραφία, καταδιωκτικά, Κ.Ο.Κ. κ.λπ.',
    examples: ['ΑΠΕΙΘΕΙΑ', 'ΒΙΑ ΚΑΤΑ ΥΠΑΛΛΗΛΩΝ', 'ΕΝΔΟΟΙΚΟΓΕΝΕΙΑΚΗ ΒΙΑ', 'ΠΛΑΣΤΟΓΡΑΦΙΑ', 'ΚΑΤΑΔΙΩΚΤΙΚΑ', 'Κ.Ο.Κ.'],
  },
];

const CATEGORY_SEVERITY_RANK: Record<AutoforoPerformanceCategoryKey, number> = {
  syllipseisListia: 1,
  syllipseisArpagiTsantas: 2,
  syllipseisOpla: 3,
  syllipseisKlopesDiarrixeis: 4,
  syllipseisNarkotika: 5,
  syllipseisLoipaAdikimata: 6,
};

export function getCategorySeverityRank(key: AutoforoPerformanceCategoryKey): number {
  return CATEGORY_SEVERITY_RANK[key] ?? 6;
}

export function detectAutoforoPerformanceCategory(input: string): OfficialAutoforoCategory {
  if (!input) return OFFICIAL_AUTOFORO_CATEGORIES[5];

  // Normalize Greek accents and uppercase
  const norm = input
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  // Αυστηρή σειρά βαρύτητας από το βαρύτερο στο ελαφρύτερο:
  // 1. ΛΗΣΤΕΙΑ -> 2. ΑΡΠΑΓΗ ΤΣΑΝΤΑΣ -> 3. ΠΕΡΙ ΟΠΛΩΝ -> 4. ΚΛΟΠΗ-ΔΙΑΡΡΗΞΗ -> 5. ΝΑΡΚΩΤΙΚΑ -> 6. ΛΟΙΠΑ ΑΥΤΟΦΩΡΑ

  // 1. Ληστεία (Ληστεία, ληστρική, απόπειρα ληστείας)
  if (norm.includes('ΛΗΣΤ') || norm.includes('ΛΗΣΤΡΙΚ')) {
    return OFFICIAL_AUTOFORO_CATEGORIES[0];
  }

  // 2. Αρπαγή Τσάντας
  if (norm.includes('ΤΣΑΝΤ') || (norm.includes('ΑΡΠΑΓ') && norm.includes('ΤΣΑΝΤ'))) {
    return OFFICIAL_AUTOFORO_CATEGORIES[1];
  }

  // 3. Κατοχή Όπλων κ.τ.λ.π. (Περί όπλων, Ν. 2168/1993, οπλοκατοχή, μαχαίρι, σουγιάς, σιδηρογροθιά, γκλοπ κ.λπ.)
  if (
    norm.includes('ΟΠΛ') ||
    norm.includes('2168') ||
    norm.includes('ΜΑΧΑΙΡ') ||
    norm.includes('ΣΟΥΓΙ') ||
    norm.includes('ΣΙΔΗΡΟΓΡΟΘΙ') ||
    norm.includes('ΣΙΔΕΡΟΓΡΟΘΙ') ||
    norm.includes('ΓΚΛΟΠ') ||
    norm.includes('ΠΙΣΤΟΛ') ||
    norm.includes('ΠΥΡΟΒΟΛ') ||
    norm.includes('ΣΦΑΙΡ') ||
    norm.includes('ΚΑΡΑΜΠΙΝ') ||
    norm.includes('ΣΠΡΕ')
  ) {
    return OFFICIAL_AUTOFORO_CATEGORIES[2];
  }

  // 4. Κλοπές - Διαρρήξεις (Κλοπή, διάρρηξη, απόπειρα κλοπής/διάρρηξης, αφαίρεση κ.λπ.)
  if (
    norm.includes('ΚΛΟΠ') ||
    norm.includes('ΔΙΑΡΡΗΞ') ||
    norm.includes('ΔΙΑΡΗΞ') ||
    norm.includes('ΑΦΑΙΡΕΣ')
  ) {
    return OFFICIAL_AUTOFORO_CATEGORIES[4];
  }

  // 5. Κατοχή Ναρκωτικών (Ν. 4139/2013, περί ναρκωτικών, κάνναβη, κοκαΐνη, ηρωίνη, χασίς κ.λπ.)
  if (
    norm.includes('ΝΑΡΚΩΤ') ||
    norm.includes('4139') ||
    norm.includes('ΚΑΝΝΑΒ') ||
    norm.includes('ΚΟΚΑΙΝ') ||
    norm.includes('ΗΡΩΙΝ') ||
    norm.includes('ΧΑΣΙΣ') ||
    norm.includes('ΙΝΔΙΚΗ') ||
    norm.includes('ΧΑΠΙΑ') ||
    norm.includes('MDMA') ||
    norm.includes('VULBEGAL')
  ) {
    return OFFICIAL_AUTOFORO_CATEGORIES[3];
  }

  // 6. Λοιπά Αυτόφωρα (Όλα τα άλλα, π.χ. απλή σωματική βλάβη, ενδοοικογενειακή βία, απείθεια, ΚΟΚ κ.λπ.)
  return OFFICIAL_AUTOFORO_CATEGORIES[5];
}

export function splitAutoforoOffenses(rawOffense: string): string[] {
  if (!rawOffense) return [];
  const protectedText = rawOffense
    .replace(/ΥΠΑΛΛΗΛΩΝ\s+ΚΑΙ\s+ΔΙΚΑΣΤΙΚΩΝ/gi, 'ΥΠΑΛΛΗΛΩΝ__KAI__ΔΙΚΑΣΤΙΚΩΝ')
    .replace(/ΟΠΛΩΝ\s+ΚΑΙ\s+ΠΥΡΟΜΑΧΙΚΩΝ/gi, 'ΟΠΛΩΝ__KAI__ΠΥΡΟΜΑΧΙΚΩΝ')
    .replace(/ΟΠΛΩΝ\s+ΚΑΙ\s+ΕΚΡΗΚΤΙΚΩΝ/gi, 'ΟΠΛΩΝ__KAI__ΕΚΡΗΚΤΙΚΩΝ');

  return protectedText
    .split(/(?:(?<!\d),(?!\d)|,(?=\s)|\s+ΚΑΙ\s+|\s*[+;]\s*)/i)
    .map(part =>
      part
        .replace(/__KAI__/g, ' ΚΑΙ ')
        .replace(/^[Α-Ω]\)\s*/i, '')
        .trim()
    )
    .filter(Boolean);
}

function formatSingleAnalysisOffenseSegment(segment: string): string {
  const clean = (segment || '').trim().toUpperCase();
  if (!clean) return '';

  const norm = clean
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (norm.includes('ΤΣΑΝΤ') || (norm.includes('ΑΡΠΑΓ') && norm.includes('ΤΣΑΝΤ'))) {
    return 'ΑΡΠΑΓΗ ΤΣΑΝΤΑΣ';
  }
  if (norm.includes('ΛΗΣΤ') || norm.includes('ΛΗΣΤΡΙΚ')) {
    return 'ΛΗΣΤΕΙΑ';
  }
  if (
    norm.includes('ΟΠΛ') ||
    norm.includes('2168') ||
    norm.includes('ΜΑΧΑΙΡ') ||
    norm.includes('ΣΟΥΓΙ') ||
    norm.includes('ΠΙΣΤΟΛ') ||
    norm.includes('ΣΙΔΗΡΟΓΡΟΘ') ||
    norm.includes('ΣΙΔΕΡΟΓΡΟΘ') ||
    norm.includes('ΓΚΛΟΠ') ||
    norm.includes('ΣΠΡΕ')
  ) {
    return 'ΠΕΡΙ ΟΠΛΩΝ';
  }
  if (
    norm.includes('ΝΑΡΚΩΤ') ||
    norm.includes('4139') ||
    norm.includes('ΚΑΝΝΑΒ') ||
    norm.includes('ΚΟΚΑΙΝ') ||
    norm.includes('ΗΡΩΙΝ') ||
    norm.includes('ΧΑΣΙΣ') ||
    norm.includes('VULBEGAL') ||
    norm.includes('MDMA')
  ) {
    return 'ΝΑΡΚΩΤΙΚΑ';
  }
  if (norm.includes('ΔΙΑΡΡΗΞ') || norm.includes('ΔΙΑΡΗΞ')) {
    return norm.includes('ΚΛΟΠ') ? 'ΚΛΟΠΗ' : 'ΔΙΑΡΡΗΞΗ';
  }
  if (norm.includes('ΚΛΟΠ')) {
    return 'ΚΛΟΠΗ';
  }
  if (norm.includes('ΕΝΔΟΟΙΚΟΓΕΝΕΙΑΚ') || (norm.includes('ΕΝΔ') && norm.includes('ΟΙΚ') && norm.includes('ΒΙΑ'))) {
    return 'ΕΝΔ. ΟΙΚ. ΒΙΑ';
  }

  return clean
    .replace(/\(\s*Ν\.\s*\d+\/\d+\s*\)/g, '')
    .replace(/\bΣΩΜΑΤΙΚΗ\b/g, 'ΣΩΜ.')
    .replace(/\bΕΠΙΚΙΝΔΥΝΗ\b/g, 'ΕΠΙΚ.')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatAnalysisOffenseTitle(rawOffense: string, offenseCategory?: string): string {
  const source = (rawOffense || offenseCategory || '').trim();
  if (!source) return 'ΛΟΙΠΑ ΑΔΙΚΗΜΑΤΑ';

  const parts = splitAutoforoOffenses(source);
  const formattedParts: string[] = [];

  for (const part of parts) {
    const formatted = formatSingleAnalysisOffenseSegment(part);
    if (formatted && !formattedParts.includes(formatted)) {
      formattedParts.push(formatted);
    }
  }

  if (formattedParts.length > 0) {
    return formattedParts.join(', ');
  }
  return formatSingleAnalysisOffenseSegment(source) || 'ΛΟΙΠΑ ΑΔΙΚΗΜΑΤΑ';
}

export function resolveAutoforoArresteeCategoryKey(
  reasonText?: string,
  entryOffenseTitle?: string,
  entryOffenseCategory?: string
): AutoforoPerformanceCategoryKey {
  const textToInspect = `${reasonText || ''} ${entryOffenseTitle || ''}`.trim();
  const detectedFromText = detectAutoforoPerformanceCategory(textToInspect).key;

  const catMatch = OFFICIAL_AUTOFORO_CATEGORIES.find(
    c =>
      c.id === entryOffenseCategory ||
      c.key === entryOffenseCategory ||
      c.label === entryOffenseCategory
  );

  if (catMatch) {
    // Εάν το κείμενο έχει βαρύτερο ή ίδιο αδίκημα από το dropdown/chip, υπερισχύει το βαρύτερο.
    // Εάν το κείμενο είναι "Λοιπά" (π.χ. custom λεκτικό) και ο χρήστης επέλεξε ρητά κατηγορία, ισχύει η επιλεγμένη κατηγορία.
    if (detectedFromText === 'syllipseisLoipaAdikimata') {
      return catMatch.key;
    }
    return getCategorySeverityRank(detectedFromText) <= getCategorySeverityRank(catMatch.key)
      ? detectedFromText
      : catMatch.key;
  }

  if (detectedFromText !== 'syllipseisLoipaAdikimata') {
    return detectedFromText;
  }

  return detectAutoforoPerformanceCategory(entryOffenseCategory || '').key;
}

export function getAutoforoEntryCategoryCounts(entry: {
  offenseCategory?: string;
  offenseTitle?: string;
  arrestCount?: number;
  arrestees?: { detailsReason?: string }[];
}): Record<AutoforoPerformanceCategoryKey, number> {
  const counts: Record<AutoforoPerformanceCategoryKey, number> = {
    syllipseisListia: 0,
    syllipseisArpagiTsantas: 0,
    syllipseisOpla: 0,
    syllipseisKlopesDiarrixeis: 0,
    syllipseisNarkotika: 0,
    syllipseisLoipaAdikimata: 0,
  };

  const arrestees = Array.isArray(entry.arrestees) ? entry.arrestees : [];
  const totalCount = Math.max(1, Number(entry.arrestCount) || arrestees.length || 1);

  if (arrestees.length > 0) {
    let counted = 0;
    arrestees.forEach((person) => {
      const reason = (person?.detailsReason || '').trim();
      const key = resolveAutoforoArresteeCategoryKey(
        reason,
        reason ? '' : entry.offenseTitle,
        entry.offenseCategory
      );
      counts[key] += 1;
      counted += 1;
    });
    if (counted < totalCount) {
      const primaryKey = resolveAutoforoArresteeCategoryKey(
        arrestees[0]?.detailsReason,
        entry.offenseTitle,
        entry.offenseCategory
      );
      counts[primaryKey] += totalCount - counted;
    }
  } else {
    const key = resolveAutoforoArresteeCategoryKey(
      '',
      entry.offenseTitle,
      entry.offenseCategory
    );
    counts[key] += totalCount;
  }

  return counts;
}

export function getAutoforoPrimaryCategoryKey(entry: {
  offenseCategory?: string;
  offenseTitle?: string;
  arrestees?: { detailsReason?: string }[];
}): AutoforoPerformanceCategoryKey {
  const arresteesText = (entry.arrestees || [])
    .map(a => a?.detailsReason || '')
    .filter(Boolean)
    .join(', ');
  return resolveAutoforoArresteeCategoryKey(
    arresteesText,
    entry.offenseTitle,
    entry.offenseCategory
  );
}

export function mergeOffenseReasonSegment(
  currentReason: string,
  newSegment: string,
  targetCategoryKey: AutoforoPerformanceCategoryKey,
  appendMode: boolean
): string {
  const cleanNew = (newSegment || '').trim().toUpperCase();
  if (!cleanNew) return currentReason || '';
  const current = (currentReason || '').trim().toUpperCase();
  if (!current) return cleanNew;

  const segments = splitAutoforoOffenses(current);
  if (segments.length <= 1 && !appendMode) {
    return cleanNew;
  }

  const existingIdx = segments.findIndex(
    seg => detectAutoforoPerformanceCategory(seg).key === targetCategoryKey
  );

  if (existingIdx >= 0) {
    segments[existingIdx] = cleanNew;
    return segments.join(', ');
  }

  if (!segments.some(s => s.toUpperCase() === cleanNew)) {
    segments.push(cleanNew);
  }
  return segments.join(', ');
}

export const OFFENSE_CATEGORIES = [
  { id: 'ΚΛΟΠΗ', label: 'Κλοπή / Διάρρηξη', defaultCol: 'syllipseisKlopesDiarrixeis' },
  { id: 'ΝΑΡΚΩΤΙΚΑ', label: 'Ναρκωτικά (Ν. 4139/13)', defaultCol: 'syllipseisNarkotika' },
  { id: 'ΟΠΛΑ', label: 'Περί Όπλων (Ν. 2168/93)', defaultCol: 'syllipseisOpla' },
  { id: 'ΚΑΤΑΔΙΩΚΤΙΚΑ', label: 'Καταδιωκτικά Έγγραφα / Ένταλμα', defaultCol: 'syllipseisLoipaAdikimata' },
  { id: 'ΛΗΣΤΕΙΑ', label: 'Ληστεία', defaultCol: 'syllipseisListia' },
  { id: 'ΑΡΠΑΓΗ ΤΣΑΝΤΑΣ', label: 'Αρπαγή Τσάντας', defaultCol: 'syllipseisArpagiTsantas' },
  { id: 'ΠΛΑΣΤΟΓΡΑΦΙΑ', label: 'Πλαστογραφία / Έγγραφα', defaultCol: 'syllipseisLoipaAdikimata' },
  { id: 'ΑΠΕΙΘΕΙΑ', label: 'Απείθεια / Αντίσταση (374 ΠΚ)', defaultCol: 'syllipseisLoipaAdikimata' },
  { id: 'ΕΝΔΟΟΙΚΟΓΕΝΕΙΑΚΗ ΒΙΑ', label: 'Ενδοοικογενειακή Βία (Ν. 3500/06)', defaultCol: 'syllipseisLoipaAdikimata' },
  { id: 'ΠΑΡΑΒΙΑΣΗ ΣΦΡΑΓΙΔΩΝ', label: 'Παραβίαση Σφραγίδων Καταστήματος', defaultCol: 'syllipseisLoipaAdikimata' },
  { id: 'ΑΛΛΟΔΑΠΟΙ', label: 'Περί Αλλοδαπών (Ν. 3386/05)', defaultCol: 'syllipseisLoipaAdikimata' },
  { id: 'ΛΟΙΠΑ', label: 'Λοιπά Αυτόφωρα Αδικήματα', defaultCol: 'syllipseisLoipaAdikimata' },
];

export function parseDateString(dateStr: string): Date {
  if (!dateStr) return new Date();
  const clean = dateStr.trim();
  if (clean.includes('-') && clean.includes('/')) {
    const slashParts = clean.split('/');
    const firstDay = slashParts[0].split('-')[0].trim();
    const m = parseInt(slashParts[1], 10) || 1;
    const y = parseInt(slashParts[2], 10) || 2026;
    return new Date(y, m - 1, parseInt(firstDay, 10) || 1);
  }
  const [d, m, y] = clean.split('/').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function formatDateToString(date: Date): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export const GREEK_MONTHS = [
  'Ιανουάριος', 'Φεβρουάριος', 'Μάρτιος', 'Απρίλιος', 'Μάιος', 'Ιούνιος',
  'Ιούλιος', 'Αύγουστος', 'Σεπτέμβριος', 'Οκτώβριος', 'Νοέμβριος', 'Δεκέμβριος'
];

export function getGreekMonthYear(dateStr: string): string {
  try {
    const d = parseDateString(dateStr);
    return `${GREEK_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return 'Σεπτέμβριος 2026';
  }
}

export function dateToIsoInputString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoToDateString(iso: string): string {
  if (!iso) {
    return getCurrentScheduleDuty().date;
  }
  const [y, m, d] = iso.split('-').map(Number);
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

export function formatOvernightDate(date: Date): string {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + 1);
  const d1 = String(date.getDate()).padStart(2, '0');
  const d2 = String(nextDate.getDate()).padStart(2, '0');
  const m = String(nextDate.getMonth() + 1).padStart(2, '0');
  const y = nextDate.getFullYear();
  return `${d1}-${d2}/${m}/${y}`;
}

export function getShiftForDate(dateStr: string): {
  type: ShiftType;
  name: string;
  hours: string;
  badgeLabel: string;
  displayDate: string;
  isNight: boolean;
} {
  const targetDate = parseDateString(dateStr);
  const anchorDate = new Date(2026, 8, 1); // 01/09/2026
  const diffTime = targetDate.getTime() - anchorDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  const cycleIndex = ((diffDays % 4) + 4) % 4;

  if (cycleIndex === 0) {
    return {
      type: 'MORNING',
      name: "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ",
      hours: '05:30-13:00',
      badgeLabel: 'Πρωινή (05:30-13:00)',
      displayDate: formatDateToString(targetDate),
      isNight: false,
    };
  } else if (cycleIndex === 1) {
    return {
      type: 'AFTERNOON',
      name: "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ",
      hours: '13:00-21:00',
      badgeLabel: 'Απογευματινή (13:00-21:00)',
      displayDate: formatDateToString(targetDate),
      isNight: false,
    };
  } else if (cycleIndex === 2) {
    return {
      type: 'NIGHT_1',
      name: "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ",
      hours: '21:00-05:30',
      badgeLabel: 'Νυχτερινή (21:00-05:30)',
      displayDate: formatOvernightDate(targetDate),
      isNight: true,
    };
  } else {
    const nextMorningDate = new Date(targetDate);
    nextMorningDate.setDate(nextMorningDate.getDate() + 1);
    return {
      type: 'MORNING',
      name: "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ",
      hours: '05:30-13:00',
      badgeLabel: 'Πρωινή (05:30-13:00)',
      displayDate: formatDateToString(nextMorningDate),
      isNight: false,
    };
  }
}

export function createBlankPerformance(code: string, center: 'A' | 'B' | 'E' | 'AKINHTA', label?: string, crewCount = 2): PatrolPerformance {
  return {
    stationCode: code,
    center,
    label: label || '',
    crewCount,
    submitted: false,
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
    notes: '',
  };
}

export const LAST_YPARXOUSA_STORAGE_KEY = 'astynomia_last_force_yparxousa';

export function getLastSavedYparxousa(): number {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(LAST_YPARXOUSA_STORAGE_KEY);
      if (saved) {
        const val = Number(saved);
        if (!isNaN(val) && val > 0) return val;
      }
    }
  } catch {}
  return 154;
}

export function setLastSavedYparxousa(val: number): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage && typeof val === 'number' && !isNaN(val) && val > 0) {
      localStorage.setItem(LAST_YPARXOUSA_STORAGE_KEY, String(val));
    }
  } catch {}
}

export function createInitialShift(dateStr?: string, timeRange?: string, customYparxousa?: number): ShiftData {
  const currentDuty = getCurrentScheduleDuty();
  const actualDate = dateStr || currentDuty.date;
  const shiftInfo = getShiftForDate(actualDate);
  const actualTimeRange = timeRange || currentDuty.timeRange || shiftInfo.hours;
  const actualShiftType = shiftInfo.type;

  const cleanDateKey = actualDate.replace(/[\/-]/g, '_');
  const cleanHoursKey = actualTimeRange.replace(/:/g, '');

  const initYparxousa = (typeof customYparxousa === 'number' && customYparxousa > 0) ? customYparxousa : getLastSavedYparxousa();
  const initKolyomenoi = 84;
  const initParousa = Math.max(0, initYparxousa - initKolyomenoi);

  return {
    id: `shift-${cleanDateKey}-${cleanHoursKey}`,
    date: actualDate,
    shiftType: actualShiftType,
    timeRange: actualTimeRange,
    shiftName: "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ",
    directionTitle: "ΔΙΕΥΘΥΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ",
    subDirectionTitle: "Α' ΥΠΟΔΙΕΥΘΥΝΣΗ ΠΕΡΙΠΟΛΙΚΩΝ",
    status: 'UNREGISTERED',
    isLocked: false,
    isRegistered: false,
    force: {
      yparxousa: initYparxousa,
      kolyomenoi: initKolyomenoi,
      parousa: initParousa,
      seTomeis: 0,
      akinhtoi: 0,
      esoterikiYpiresia: initParousa,
      diatithemewnoiAstynomikoi: 0,
      diatithemenaMesa: 0,
      pragmatopoiithenta: 0,
    },
    officers: {
      grammateasName: 'ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ',
      grammateasRank: 'ΑΡΧΙΦΥΛΑΚΑΣ',
      proistamenosName: 'ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ',
      proistamenosRank: 'Υ/Β',
      city: 'ΑΘΗΝΑ',
    },
    stations: {
      aKentros: [],
      bKentros: [],
      eKentros: [],
      akinhta: [],
    },
    performances: {},
    prosagoges: [],
    autofora: [],
    recoveredVehicles: [],
    supplementary: {
      portofoladesImedapoi: 0,
      portofoladesAllodapoi: 0,
      elegxoiKatastimatonGenika: 0,
      elegxoiGiaDiataraxi: 0,
      vevaiotheisesParavaseisDiataraxi: 0,
      minyseisDiataraxi: 0,
      autoforaDiataraxi: 0,
      sfragiseisKatastimaton: 0,
      paravaseisKokRampesAMEA: 0,
      elegxoiKatastimataMyna: 0,
      elegxoiAtomonKatastimata: 0,
      paravaseisKatastimata: 0,
      elegxoiAtomonMMM: 0,
      paravaseisMMM: 0,
      elegxoiAtomonLoipa: 0,
      paravaseisLoipa: 0,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
