export type ShiftType = 'MORNING' | 'AFTERNOON' | 'NIGHT' | 'NIGHT_1' | 'NIGHT_2' | 'CUSTOM';

export interface StationConfig {
  code: string;
  center: 'A' | 'B' | 'E' | 'AKINHTA';
  label?: string; // π.χ. Πρεσβεία Η.Π.Α. - Κτίριο
  crewCount: number; // 2 άτομα
  isActive: boolean;
}

export interface ShiftForce {
  yparxousa: number; // Υπάρχουσα δύναμη (π.χ. 154)
  kolyomenoi: number; // Κωλυόμενοι (π.χ. 84 - άδειες, αναρρωτικές, αποσπάσεις)
  parousa: number; // Παρούσα (π.χ. 70 = 154 - 84)
  seTomeis: number; // Διατιθέμενοι σε τομείς (π.χ. 55)
  akinhtoi: number; // Ακίνητοι στόχοι (π.χ. 6)
  esoterikiYpiresia: number; // Εσωτερική Υπηρεσία (π.χ. 9)
  diatithemewnoiAstynomikoi: number;
  diatithemenaMesa: number;
  pragmatopoiithenta: number;
}

export interface ShiftOfficers {
  grammateasName: string; // Όνομα Γραμματέα
  grammateasRank: string; // Βαθμός Γραμματέα
  proistamenosName: string; // Όνομα Προϊσταμένου
  proistamenosRank: string; // Βαθμός Προϊσταμένου
  city: string; // Πόλη (π.χ. Αθήνα)
}

export interface PatrolPerformance {
  stationCode: string; // π.χ. "Α 1-1"
  center?: 'A' | 'B' | 'E' | 'AKINHTA';
  crewNames?: string; // Ονόματα πληρώματος (Οδηγός/Συνοδηγός)
  label?: string; // Για ακίνητους στόχους
  crewCount?: number; // 2 άτομα συνήθως
  submitted?: boolean;
  submittedAt?: string;
  submittedBy?: string;
  lastUpdated?: string;
  // Σήματα & Έλεγχοι
  smataKentrou: number; // Σήματα Κέντρου
  elegxoiOximaton: number; // Έλεγχοι Οχημάτων
  elegxoiAtomonImedapoi: number; // Έλεγχοι Ατόμων Ημεδαποί
  elegxoiAtomonAllodapoi: number; // Έλεγχοι Ατόμων Αλλοδαποί
  prosagogesImedapoi: number; // Προσαγωγές Ημεδαποί
  prosagogesAllodapoi: number; // Προσαγωγές Αλλοδαποί
  minyseisGenika: number; // Μηνύσεις Γενικά
  // Τροχονομικά
  troxPointSystem: number; // POINT SYSTEM (Σοβαρές Παραβάσεις)
  troxLoipesKliseis: number; // Λοιπές Κλήσεις
  troxStathmefseis: number; // Σταθμεύσεις
  troxMynyseisKOK: number; // Μηνύσεις Κ.Ο.Κ.
  // Συλλήψεις
  syllipseisListia: number; // Ληστεία
  syllipseisArpagiTsantas: number; // Αρπαγή Τσάντας
  syllipseisOpla: number; // Περί Όπλων
  syllipseisNarkotika: number; // Ναρκωτικά
  syllipseisKlopesDiarrixeis: number; // Κλοπές - Διαρρήξεις
  syllipseisLoipaAdikimata: number; // Λοιπά Αδικήματα
  // Ανευρέσεις
  anevreseisAftokinita: number; // Ανευρέσεις Αυτοκίνητα
  anevreseisDikyKla: number; // Ανευρέσεις Δίκυκλα
  notes?: string;
}

export interface ProsagogiEntry {
  id: string;
  time: string; // HH:MM
  stationCode: string;
  center: string;
  department: string; // Τ.Δ.Ε.Ε. / Α.Τ. / ΥΠ/ΝΣΗ / Τ.Τ.
  count: number;
  category: 'ΗΜΕΔΑΠΟΣ' | 'ΑΛΛΟΔΑΠΟΣ';
  nationality: string;
  remarks: string; // Αιτία / Παρατηρήσεις
  isAutoforo: boolean;
  autoforoId?: string;
  createdAt: string;
}

export interface ArresteePerson {
  fullName: string; // Ονοματεπώνυμο
  lastName?: string; // Επώνυμο
  firstName?: string; // Όνομα
  fatherName: string; // Όνομα Πατρός
  birthYear: string; // Έτος Γέννησης π.χ. "2009"
  birthPlace: string; // Τόπος Γέννησης / Χώρα (π.χ. "ΑΘΗΝΑ", "ΣΥΡΙΑ")
  nationality?: string; // Υπηκοότητα
  gender?: 'MALE' | 'FEMALE'; // Φύλο (Άνδρας 'Ο' / Γυναίκα 'Η')
  detailsReason?: string; // π.χ. "ΚΛΟΠΗ"
  weaponType?: string; // π.χ. "ΜΑΧΑΙΡΙ", "ΠΙΣΤΟΛΙ"
  knifeLength?: string; // π.χ. "18 εκ." ή "λάμα 9 εκ., ολικό 20 εκ."
  drugType?: string; // π.χ. "ΑΚΑΤΕΡΓΑΣΤΗ ΚΑΝΝΑΒΗ"
  drugQuantity?: string; // π.χ. "2.4 γρ."
  robberyType?: string; // 'ΛΗΣΤΕΙΑ' | 'ΑΠΟΠΕΙΡΑ ΛΗΣΤΕΙΑΣ'
  robberyMethod?: string; // π.χ. "ΜΕ ΧΡΗΣΗ ΣΩΜΑΤΙΚΗΣ ΒΙΑΣ", "ΜΕ ΑΠΕΙΛΗ ΟΠΛΟΥ"
  robberyStolenItem?: string; // π.χ. "50€", "ΚΙΝΗΤΟ ΤΗΛΕΦΩΝΟ"
  theftType?: string; // 'ΚΛΟΠΗ' | 'ΑΠΟΠΕΙΡΑ ΚΛΟΠΗΣ' | 'ΔΙΑΡΡΗΞΗ' | 'ΑΠΟΠΕΙΡΑ ΔΙΑΡΡΗΞΗΣ' | 'ΚΛΟΠΗ ΤΡΟΧΟΦΟΡΟΥ'
  theftFrom?: string; // π.χ. "ΑΠΟ ΚΑΤΑΣΤΗΜΑ", "ΑΠΟ ΟΙΚΙΑ"
  theftStolenItem?: string; // π.χ. "ΑΝΤΙΚΕΙΜΕΝΑ ΑΞΙΑΣ 50€"
}

export interface AutoforoArrestEntry {
  id: string;
  orderNumber?: number;
  time: string; // HH:MM (π.χ. "07:10")
  stationCode: string; // π.χ. "Α 3-1/Α"
  center?: string; // π.χ. "A", "B", "E", "AKINHTA"
  location: string; // Τοποθεσία Σύλληψης
  competentDepartment: string; // Αρμόδιο Τμήμα
  offenseCategory: string; // 'ΚΛΟΠΗ' | 'ΝΑΡΚΩΤΙΚΑ' | 'ΟΠΛΑ' | 'ΛΗΣΤΕΙΑ' | 'ΚΑΤΑΔΙΩΚΤΙΚΑ' | 'ΛΟΙΠΑ' κ.λπ.
  offenseTitle: string; // Τίτλος Αδικήματος
  arrestCount: number;
  arrestees?: ArresteePerson[];
  weaponType?: string; // π.χ. "ΜΑΧΑΙΡΙ", "ΠΙΣΤΟΛΙ", "ΣΟΥΓΙΑΣ"
  knifeLength?: string; // π.χ. "18 εκ."
  drugType?: string; // π.χ. "ΑΚΑΤΕΡΓΑΣΤΗ ΚΑΝΝΑΒΗ"
  drugQuantity?: string; // π.χ. "2.4 γρ."
  robberyType?: string;
  robberyMethod?: string;
  robberyStolenItem?: string;
  theftType?: string;
  theftFrom?: string;
  theftStolenItem?: string;
  dispatchText: string; // Πλήρες επίσημο κείμενο για το Ενημερωτικό Δελτίο της Υποδιεύθυνσης
  status?: 'PENDING' | 'CONFIRMED';
  isPreviousShift?: boolean; // Ένδειξη αν αφορά προηγούμενη βάρδια
  shiftDate?: string; // Ημερομηνία προηγούμενης βάρδιας (π.χ. "06/09")
  createdAt: string;
}

export interface RecoveredVehicleEntry {
  id: string;
  time: string; // HH:MM ή Ημερομηνία (π.χ. "06/09") αν είναι προηγούμενης βάρδιας
  stationCode: string;
  locationAndDept: string; // π.χ. "Λ. Αλεξάνδρας 22 - Τ.Δ.Ε.Ε. Αμπελοκήπων"
  plateAndDetails: string; // π.χ. "ΥΖ-951 YAMAHA XT ΜΑΥΡΟ"
  vehicleType: 'ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ., Φ.' | 'ΑΥΤΟΚΙΝΗΤΟ-Ι.Χ.Φ.' | 'ΔΙΚΥΚΛΟ' | 'Ι.Χ.Ε.' | 'Δ/Κ' | 'Φ/Γ' | 'ΦΟΡΤΗΓΟ' | string;
  recoveryMethod: 'ΠΕΡΙΠΟΛΙΑ - ΕΛΕΓΧΟΣ' | 'ΣΗΜΑ Κ.Α.Δ.' | 'ΚΑΤΑΔΙΩΞΗ' | 'ΚΛΑΠΕΝ' | 'ΑΝΕΥΡΕΘΕΝ' | 'ΚΑΤΑΣΧΕΘΕΝ' | 'ΑΥΤΟΤΕΛΩΣ' | 'ΚΑΤΟΠΙΝ ΣΗΜΑΤΟΣ' | 'ΜΕ ΣΥΛΛΗΨΗ' | string;
  isPreviousShift?: boolean; // Ένδειξη αν αφορά προηγούμενη βάρδια
  shiftDate?: string; // Ημερομηνία προηγούμενης βάρδιας (π.χ. "06/09")
  createdAt: string;
}

export interface SupplementaryData {
  pragmatopoiithentesAstynomikoi?: number;
  diatithemenoiAstynomikoi?: number;
  portofoladesImedapoi: number;
  portofoladesAllodapoi: number;
  elegxoiKatastimatonGenika: number;
  elegxoiGiaDiataraxi: number;
  vevaiotheisesParavaseisDiataraxi: number;
  minyseisDiataraxi: number;
  autoforaDiataraxi: number;
  sfragiseisKatastimaton: number;
  paravaseisKokRampesAMEA: number;
  elegxoiKatastimataMyna: number;
  elegxoiAtomonKatastimata: number;
  paravaseisKatastimata: number;
  elegxoiAtomonMMM: number;
  paravaseisMMM: number;
  elegxoiAtomonLoipa: number;
  paravaseisLoipa: number;
  // COVID-19 Specific Performance fields
  elegxoiCovidAtomon?: number;
  elegxoiCovidKatastimaton?: number;
  elegxoiCovidOximaton?: number;
  paravaseisCovidMaska?: number;
  paravaseisCovidMetakinisi?: number;
  paravaseisCovidKatastimata?: number;
  prostimaCovidSynolo?: number;
  prostimaCovidPosa?: number;
}

export interface ShiftData {
  id: string;
  date: string; // DD/MM/YYYY π.χ. "05/09/2026" ή "03-04/09/2026"
  shiftType: ShiftType;
  timeRange: string; // π.χ. "05:30-13:00"
  shiftName: string; // "Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ"
  directionTitle: string; // "ΔΙΕΥΘΥΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ"
  subDirectionTitle: string; // "ΥΠΟΔΙΕΥΘΥΝΣΗ ΠΕΡΙΠΟΛΙΚΩΝ"
  status: 'ACTIVE' | 'LOCKED' | 'UNREGISTERED' | 'CLOSED' | 'ARCHIVED';
  isLocked?: boolean;
  isRegistered?: boolean;
  lockedAt?: string;
  force: ShiftForce;
  officers: ShiftOfficers;
  stations: {
    aKentros: string[];
    bKentros: string[];
    eKentros: string[];
    akinhta: { code: string; label: string; crewCount?: number }[];
    customStations?: { code: string; center: 'A' | 'B' | 'E' | 'AKINHTA'; label?: string; crewCount: number }[];
  };
  performances: Record<string, PatrolPerformance>;
  prosagoges: ProsagogiEntry[];
  autofora: AutoforoArrestEntry[];
  recoveredVehicles: RecoveredVehicleEntry[];
  supplementary: SupplementaryData;
  prosagogesSheetGrid?: {
    columns: string[];
    rows: string[][];
  };
  createdAt: string;
  updatedAt: string;
}

export type MainControlPage = 'PROSAGOGES' | 'APODOSI' | 'SYLLIPSEIS';

export type FlashAlertPriority = 'CRITICAL' | 'HIGH' | 'INFO';
export type FlashAlertCategory =
  | 'WANTED_VEHICLE'
  | 'WANTED_PERSON'
  | 'DIRECTIVE'
  | 'INCIDENT'
  | 'CALLOUT'
  | 'GENERAL';
export type FlashAlertScope = 'ALL' | 'A' | 'B' | 'E' | 'AKINHTA' | string;

export interface FlashAlert {
  id: string;
  shiftId?: string; // Optional shift association
  title: string; // e.g. "ΑΝΑΖΗΤΗΣΗ ΚΛΑΠΕΝΤΟΣ ΟΧΗΜΑΤΟΣ"
  message: string; // e.g. "ΥΖ-1234 ΙΧΕ μαύρο μάρκας YAMAHA κατεύθυνση προς Ομόνοια..."
  priority: FlashAlertPriority; // 'CRITICAL' (Red), 'HIGH' (Amber), 'INFO' (Blue)
  category: FlashAlertCategory;
  scope: FlashAlertScope; // 'ALL', 'A', 'B', 'E', 'AKINHTA', or specific station 'Α 1-1'
  targetLabel?: string;
  createdAt: string; // ISO string
  time: string; // HH:MM
  sender: string; // "ΓΡΑΜΜΑΤΕΙΑ" | "ΚΕΝΤΡΟ ΑΜΕΣΗΣ ΔΡΑΣΗΣ"
  isActive: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
  acknowledgedBy?: string[]; // array of station codes that acknowledged receipt
  details?: {
    plate?: string;
    vehicleModel?: string;
    vehicleColor?: string;
    personDescription?: string;
    armedInfo?: string;
    location?: string;
    escapeDirection?: string;
  };
}

export interface AppState {
  activeShift: ShiftData;
  shiftsList: {
    id: string;
    date: string;
    timeRange: string;
    shiftType: string;
    status: 'ACTIVE' | 'LOCKED' | 'UNREGISTERED' | string;
    isLocked?: boolean;
    isRegistered?: boolean;
  }[];
  secretariatPin: string;
}
