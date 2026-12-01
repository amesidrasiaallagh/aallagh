import React from 'react';
import { detectAutoforoPerformanceCategory } from '../../data/defaultData';

export function formatWeaponReason(weaponType: string, knifeLength?: string): string {
  const cleanWeapon = (weaponType || '').trim().toUpperCase();
  const cleanLen = (knifeLength || '').trim().toUpperCase();
  const isKnife = cleanWeapon.includes('ΜΑΧΑΙΡ') || cleanWeapon.includes('ΣΟΥΓΙ');

  if (cleanWeapon) {
    if (isKnife && cleanLen) {
      return `ΠΕΡΙ ΟΠΛΩΝ (Ν. 2168/93) - ${cleanWeapon} ΜΗΚΟΥΣ ${cleanLen}`;
    }
    return `ΠΕΡΙ ΟΠΛΩΝ (Ν. 2168/93) - ${cleanWeapon}`;
  }
  return 'ΠΕΡΙ ΟΠΛΩΝ (Ν. 2168/93)';
}

export function formatDrugReason(drugType: string, drugQuantity?: string): string {
  const cleanType = (drugType || '').trim().toUpperCase();
  const cleanQty = (drugQuantity || '').trim().toUpperCase();

  if (cleanType && cleanQty) {
    return `ΝΑΡΚΩΤΙΚΑ (Ν. 4139/13) - ${cleanQty} ${cleanType}`;
  }
  if (cleanType) {
    return `ΝΑΡΚΩΤΙΚΑ (Ν. 4139/13) - ${cleanType}`;
  }
  if (cleanQty) {
    return `ΝΑΡΚΩΤΙΚΑ (Ν. 4139/13) - ΠΟΣΟΤΗΤΑ ${cleanQty}`;
  }
  return 'ΝΑΡΚΩΤΙΚΑ (Ν. 4139/13)';
}

export function formatRobberyReason(
  robberyType: string = 'ΛΗΣΤΕΙΑ',
  robberyMethod?: string,
  robberyStolenItem?: string
): string {
  const isAttempt = (robberyType || '').trim().toUpperCase().includes('ΑΠΟΠΕΙΡ');
  const baseTitle = isAttempt ? 'ΑΠΟΠΕΙΡΑ ΛΗΣΤΕΙΑΣ' : 'ΛΗΣΤΕΙΑ';
  const cleanMethod = (robberyMethod || '').trim().toUpperCase();
  const cleanItem = (robberyStolenItem || '').trim().toUpperCase();

  let methodClause = '';
  if (cleanMethod) {
    methodClause = cleanMethod.startsWith('ΜΕ ') ? cleanMethod : `ΜΕ ${cleanMethod}`;
  }

  let itemClause = '';
  if (cleanItem) {
    if (
      cleanItem.startsWith('ΑΦΑΙΡΕΣ') ||
      cleanItem.startsWith('ΑΦΑΙΡΕΣΑΙ ') ||
      cleanItem.startsWith('ΑΦΑΙΡΕΣΕ ') ||
      cleanItem.startsWith('ΑΦΑΙΡΕΣΑΝ ')
    ) {
      itemClause = cleanItem;
    } else {
      itemClause = isAttempt ? `(ΑΠΟΠΕΙΡΑ ΑΦΑΙΡΕΣΗΣ ${cleanItem})` : `ΑΦΑΙΡΕΣΕ ${cleanItem}`;
    }
  }

  const parts = [baseTitle, methodClause, itemClause].filter(Boolean);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export function formatTheftReason(
  theftType: string = 'ΚΛΟΠΗ',
  theftFrom?: string,
  theftStolenItem?: string
): string {
  const upper = (theftType || '').trim().toUpperCase();
  const isAttempt = upper.includes('ΑΠΟΠΕΙΡ');
  const isDiarrixi = upper.includes('ΔΙΑΡΡΗΞ');

  let baseTitle = 'ΚΛΟΠΗ';
  if (upper === 'ΑΠΟΠΕΙΡΑ ΔΙΑΡΡΗΞΗΣ' || (isAttempt && isDiarrixi)) {
    baseTitle = 'ΑΠΟΠΕΙΡΑ ΔΙΑΡΡΗΞΗΣ';
  } else if (upper === 'ΑΠΟΠΕΙΡΑ ΚΛΟΠΗΣ' || (isAttempt && !isDiarrixi)) {
    baseTitle = 'ΑΠΟΠΕΙΡΑ ΚΛΟΠΗΣ';
  } else if (upper === 'ΔΙΑΡΡΗΞΗ' || isDiarrixi) {
    baseTitle = 'ΔΙΑΡΡΗΞΗ';
  } else if (theftType && upper !== 'ΚΛΟΠΕΣ_ΔΙΑΡΡΗΞΕΙΣ') {
    baseTitle = upper;
  }

  const cleanFrom = (theftFrom || '').trim().toUpperCase();
  const cleanItem = (theftStolenItem || '').trim().toUpperCase();

  const isDiarrixiMode = isDiarrixi || baseTitle.includes('ΔΙΑΡΡΗΞ');

  let fromClause = '';
  if (cleanFrom) {
    if (isDiarrixiMode) {
      if (cleanFrom.startsWith('ΣΕ ')) {
        fromClause = cleanFrom;
      } else if (cleanFrom.startsWith('ΑΠΟ ')) {
        fromClause = `ΣΕ ${cleanFrom.slice(4).trim()}`;
      } else {
        fromClause = `ΣΕ ${cleanFrom}`;
      }
    } else {
      if (cleanFrom.startsWith('ΑΠΟ ')) {
        fromClause = cleanFrom;
      } else if (cleanFrom.startsWith('ΣΕ ')) {
        fromClause = `ΑΠΟ ${cleanFrom.slice(3).trim()}`;
      } else {
        fromClause = `ΑΠΟ ${cleanFrom}`;
      }
    }
  }

  let itemClause = '';
  if (cleanItem) {
    if (
      cleanItem.startsWith('ΑΦΑΙΡΕΣ') ||
      cleanItem.startsWith('ΑΦΑΙΡΕΣΑΙ ') ||
      cleanItem.startsWith('ΑΦΑΙΡΕΣΕ ') ||
      cleanItem.startsWith('ΑΦΑΙΡΕΣΑΝ ')
    ) {
      itemClause = cleanItem;
    } else {
      itemClause = cleanItem;
    }
  }

  const parts = [baseTitle, fromClause, itemClause].filter(Boolean);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export interface AutoforoSpecializedFieldsProps {
  offenseCategory?: string;
  detailsReason?: string;
  weaponType?: string;
  knifeLength?: string;
  drugType?: string;
  drugQuantity?: string;
  robberyType?: string;
  robberyMethod?: string;
  robberyStolenItem?: string;
  theftType?: string;
  theftFrom?: string;
  theftStolenItem?: string;
  onUpdateWeapon: (weaponType: string, knifeLength?: string) => void;
  onUpdateDrug: (drugType: string, drugQuantity?: string) => void;
  onUpdateRobbery?: (robberyType: string, robberyMethod: string, robberyStolenItem: string) => void;
  onUpdateTheft?: (theftType: string, theftFrom: string, theftStolenItem: string) => void;
}

export const AutoforoSpecializedFields: React.FC<AutoforoSpecializedFieldsProps> = ({
  offenseCategory = '',
  detailsReason = '',
  weaponType = '',
  knifeLength = '',
  drugType = '',
  drugQuantity = '',
  robberyType = 'ΛΗΣΤΕΙΑ',
  robberyMethod = '',
  robberyStolenItem = '',
  theftType = 'ΚΛΟΠΗ',
  theftFrom = '',
  theftStolenItem = '',
  onUpdateWeapon,
  onUpdateDrug,
  onUpdateRobbery,
  onUpdateTheft,
}) => {
  const combined = `${offenseCategory} ${detailsReason}`.toUpperCase();
  const detectedCat = detectAutoforoPerformanceCategory(combined);

  const isWeaponCat =
    offenseCategory === 'ΟΠΛΑ' ||
    detectedCat.key === 'syllipseisOpla' ||
    combined.includes('ΟΠΛ') ||
    combined.includes('2168') ||
    combined.includes('ΜΑΧΑΙΡ') ||
    combined.includes('ΣΟΥΓΙ') ||
    combined.includes('ΠΙΣΤΟΛ') ||
    combined.includes('ΣΙΔΗΡΟΓΡΟΘ') ||
    combined.includes('ΓΚΛΟΠ');

  const isDrugCat =
    offenseCategory === 'ΝΑΡΚΩΤΙΚΑ' ||
    detectedCat.key === 'syllipseisNarkotika' ||
    combined.includes('ΝΑΡΚΩΤ') ||
    combined.includes('4139') ||
    combined.includes('ΚΑΝΝΑΒ') ||
    combined.includes('ΚΟΚΑΙΝ') ||
    combined.includes('ΗΡΩΙΝ') ||
    combined.includes('ΧΑΣΙΣ') ||
    combined.includes('VULBEGAL');

  const isRobberyCat =
    offenseCategory === 'ΛΗΣΤΕΙΑ' ||
    detectedCat.key === 'syllipseisListia' ||
    combined.includes('ΛΗΣΤ') ||
    (combined.includes('ΣΩΜΑΤΙΚ') && combined.includes('ΒΙΑ')) ||
    combined.includes('ΛΗΣΤΡΙΚ');

  const isTheftCat =
    offenseCategory === 'ΚΛΟΠΗ' ||
    offenseCategory === 'ΚΛΟΠΕΣ_ΔΙΑΡΡΗΞΕΙΣ' ||
    detectedCat.key === 'syllipseisKlopesDiarrixeis' ||
    combined.includes('ΚΛΟΠ') ||
    combined.includes('ΔΙΑΡΡΗΞ');

  // If none of the specialized categories match, do not render
  if (!isWeaponCat && !isDrugCat && !isRobberyCat && !isTheftCat) {
    return null;
  }

  const isKnife =
    (weaponType || '').toUpperCase().includes('ΜΑΧΑΙΡ') ||
    (weaponType || '').toUpperCase().includes('ΣΟΥΓΙ') ||
    detailsReason.toUpperCase().includes('ΜΑΧΑΙΡ') ||
    detailsReason.toUpperCase().includes('ΣΟΥΓΙ') ||
    !weaponType;

  return (
    <div className="mt-3 space-y-3">
      {/* 1. ΕΞΕΙΔΙΚΕΥΣΗ ΠΕΡΙ ΟΠΛΩΝ */}
      {isWeaponCat && (
        <div className="p-3.5 bg-gradient-to-br from-red-950/80 via-slate-900/90 to-amber-950/60 border-2 border-red-500/60 rounded-2xl shadow-xl shadow-red-950/50 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-red-500/30">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-red-500/20 text-red-300 rounded-lg border border-red-400/30 text-base">
                🔫
              </span>
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <span>Εξειδίκευση: Περί Όπλων (Ν. 2168/93)</span>
                </h4>
                <p className="text-[10px] text-red-200/80">
                  Σημειώστε τον τύπο όπλου και αν είναι μαχαίρι/σουγιάς το μήκος του
                </p>
              </div>
            </div>
            <span className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-red-500 text-white font-black tracking-wider">
              ΕΙΔΙΚΑ ΠΕΔΙΑ
            </span>
          </div>

          {/* Τύπος Όπλου */}
          <div>
            <label className="text-[11px] text-red-200 font-bold block mb-1">
              Τύπος Όπλου:
            </label>
            <input
              type="text"
              autoCapitalize="characters"
              placeholder="π.χ. ΜΑΧΑΙΡΙ, ΣΟΥΓΙΑΣ, ΠΙΣΤΟΛΙ 9mm, ΣΙΔΗΡΟΓΡΟΘΙΑ"
              value={weaponType}
              onChange={e => onUpdateWeapon(e.target.value.toUpperCase(), knifeLength)}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-950 border border-red-400/50 rounded-xl font-semibold text-sm text-white focus:border-red-400 focus:outline-hidden"
            />
            {/* Quick Type Pills */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[
                'ΜΑΧΑΙΡΙ',
                'ΣΟΥΓΙΑΣ',
                'ΠΙΣΤΟΛΙ',
                'ΠΕΡΙΣΤΡΟΦΟ',
                'ΣΙΔΗΡΟΓΡΟΘΙΑ',
                'ΣΠΡΕΪ ΠΙΠΕΡΙΟΥ',
                'ΠΤΥΣΣΟΜΕΝΟ ΓΚΛΟΠ',
                'ΑΕΡΟΒΟΛΟ',
                'ΚΥΝΗΓΕΤΙΚΟ ΟΠΛΟ',
              ].map(w => (
                <button
                  key={w}
                  type="button"
                  onClick={() => onUpdateWeapon(w, knifeLength)}
                  className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                    weaponType.toUpperCase() === w
                      ? 'bg-red-500 text-white border-red-300 font-black shadow-sm'
                      : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* Αν είναι ΜΑΧΑΙΡΙ / ΣΟΥΓΙΑΣ: Μήκος Μαχαιριού */}
          {isKnife && (
            <div className="pt-2 border-t border-red-500/20 space-y-1.5 bg-red-900/30 p-2.5 rounded-xl border border-red-500/40">
              <div className="flex items-center justify-between">
                <label className="text-[11px] text-amber-200 font-bold flex items-center gap-1.5">
                  <span>🔪 Μήκος Μαχαιριού / Λάμας:</span>
                </label>
                <span className="text-[10px] text-amber-300/90 font-mono font-bold">σε εκατοστά (εκ.)</span>
              </div>
              <input
                type="text"
                placeholder="π.χ. 18 εκ. (ή λάμα 8 εκ., ολικό 19 εκ.)"
                value={knifeLength}
                onChange={e => onUpdateWeapon(weaponType || 'ΜΑΧΑΙΡΙ', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-950 border border-amber-400/60 rounded-xl font-semibold text-sm text-white focus:border-amber-300 focus:outline-hidden"
              />
              {/* Quick Length Chips */}
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {['12 εκ.', '15 εκ.', '18 εκ.', '20 εκ.', '22 εκ.', '25 εκ.', '30 εκ.'].map(len => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => onUpdateWeapon(weaponType || 'ΜΑΧΑΙΡΙ', len)}
                    className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                      knifeLength === len
                        ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-amber-100 border-amber-500/30'
                    }`}
                  >
                    {len}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Formatted Output Preview */}
          <div className="p-2 rounded-lg bg-black/40 border border-white/10 text-[11px] font-mono text-amber-300 flex items-center justify-between">
            <span className="text-slate-400 text-[10px]">Διατύπωση:</span>
            <span className="font-bold">{formatWeaponReason(weaponType, knifeLength)}</span>
          </div>
        </div>
      )}

      {/* 2. ΕΞΕΙΔΙΚΕΥΣΗ ΠΕΡΙ ΝΑΡΚΩΤΙΚΩΝ */}
      {isDrugCat && (
        <div className="p-3.5 bg-gradient-to-br from-indigo-950/80 via-slate-900/90 to-purple-950/60 border-2 border-purple-500/60 rounded-2xl shadow-xl shadow-purple-950/50 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-purple-500/30">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-purple-500/20 text-purple-300 rounded-lg border border-purple-400/30 text-base">
                💊
              </span>
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <span>Εξειδίκευση: Περί Ναρκωτικών (Ν. 4139/13)</span>
                </h4>
                <p className="text-[10px] text-purple-200/80">
                  Σημειώστε το είδος των ναρκωτικών και την ποσότητα
                </p>
              </div>
            </div>
            <span className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-purple-500 text-white font-black tracking-wider">
              ΕΙΔΙΚΑ ΠΕΔΙΑ
            </span>
          </div>

          {/* Είδος Ναρκωτικών */}
          <div>
            <label className="text-[11px] text-purple-200 font-bold block mb-1">
              Είδος Ναρκωτικών:
            </label>
            <input
              type="text"
              autoCapitalize="characters"
              placeholder="π.χ. ΑΚΑΤΕΡΓΑΣΤΗ ΚΑΝΝΑΒΗ, ΚΟΚΑΪΝΗ, ΗΡΩΙΝΗ"
              value={drugType}
              onChange={e => onUpdateDrug(e.target.value.toUpperCase(), drugQuantity)}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-950 border border-purple-400/50 rounded-xl font-semibold text-sm text-white focus:border-purple-400 focus:outline-hidden"
            />
            {/* Quick Drug Pills */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[
                'ΑΚΑΤΕΡΓΑΣΤΗ ΚΑΝΝΑΒΗ',
                'ΚΑΤΕΡΓΑΣΜΕΝΗ ΚΑΝΝΑΒΗ (ΣΟΚΟΛΑΤΑ)',
                'ΚΟΚΑΪΝΗ',
                'ΗΡΩΙΝΗ',
                'ΧΑΠΙΑ / VULBEGAL',
                'MDMA / ECSTASY',
                'CRYSTAL METH',
                'ΧΑΣΙΣΕΛΑΙΟ',
              ].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onUpdateDrug(d, drugQuantity)}
                  className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                    drugType.toUpperCase() === d
                      ? 'bg-purple-600 text-white border-purple-300 font-black shadow-sm'
                      : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Ποσότητα */}
          <div className="pt-2 border-t border-purple-500/20 space-y-1.5 bg-purple-900/30 p-2.5 rounded-xl border border-purple-500/40">
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-amber-200 font-bold flex items-center gap-1.5">
                <span>⚖️ Ποσότητα:</span>
              </label>
              <span className="text-[10px] text-amber-300/90 font-mono font-bold">σε γραμμάρια (γρ.) ή τεμάχια</span>
            </div>
            <input
              type="text"
              placeholder="π.χ. 2.4 γρ. ή 1 φιξάκι ή 10 δισκία"
              value={drugQuantity}
              onChange={e => onUpdateDrug(drugType || 'ΑΚΑΤΕΡΓΑΣΤΗ ΚΑΝΝΑΒΗ', e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-950 border border-amber-400/60 rounded-xl font-semibold text-sm text-white focus:border-amber-300 focus:outline-hidden"
            />
            {/* Quick Quantity Chips */}
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {['0.5 γρ.', '1.0 γρ.', '1.5 γρ.', '2.0 γρ.', '3.5 γρ.', '5.0 γρ.', '10 γρ.', '1 φιξάκι', '10 δισκία'].map(qty => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => onUpdateDrug(drugType || 'ΑΚΑΤΕΡΓΑΣΤΗ ΚΑΝΝΑΒΗ', qty)}
                  className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                    drugQuantity === qty
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-sm'
                      : 'bg-white/10 hover:bg-white/20 text-amber-100 border-amber-500/30'
                  }`}
                >
                  {qty}
                </button>
              ))}
            </div>
          </div>

          {/* Formatted Output Preview */}
          <div className="p-2 rounded-lg bg-black/40 border border-white/10 text-[11px] font-mono text-purple-300 flex items-center justify-between">
            <span className="text-slate-400 text-[10px]">Διατύπωση:</span>
            <span className="font-bold">{formatDrugReason(drugType, drugQuantity)}</span>
          </div>
        </div>
      )}

      {/* 3. ΕΞΕΙΔΙΚΕΥΣΗ ΛΗΣΤΕΙΑΣ */}
      {isRobberyCat && (
        <div className="p-3.5 bg-gradient-to-br from-amber-950/80 via-slate-900/90 to-red-950/70 border-2 border-amber-500/60 rounded-2xl shadow-xl shadow-amber-950/50 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-amber-500/30">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-amber-500/20 text-amber-300 rounded-lg border border-amber-400/30 text-base">
                ⚠️
              </span>
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <span>Εξειδίκευση: Ληστεία</span>
                </h4>
                <p className="text-[10px] text-amber-200/80">
                  Σημειώστε τον τρόπο τέλεσης (βία/απειλή) και τι αφαιρέθηκε / ποσό
                </p>
              </div>
            </div>
            <span className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-black tracking-wider">
              ΕΙΔΙΚΑ ΠΕΔΙΑ
            </span>
          </div>

          {/* Κατάσταση: Τετελεσμένη ή Απόπειρα */}
          <div>
            <label className="text-[11px] text-amber-200 font-bold block mb-1">
              Κατάσταση Αδικήματος:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'ΛΗΣΤΕΙΑ', label: '🔴 ΤΕΤΕΛΕΣΜΕΝΗ ΛΗΣΤΕΙΑ' },
                { id: 'ΑΠΟΠΕΙΡΑ ΛΗΣΤΕΙΑΣ', label: '🟡 ΑΠΟΠΕΙΡΑ ΛΗΣΤΕΙΑΣ' },
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateRobbery?.(t.id, robberyMethod, robberyStolenItem)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition active:scale-95 cursor-pointer text-center ${
                    (robberyType || 'ΛΗΣΤΕΙΑ').toUpperCase().includes('ΑΠΟΠΕΙΡ') === t.id.includes('ΑΠΟΠΕΙΡ')
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-md'
                      : 'bg-slate-950/70 border-white/15 text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Τρόπος Τέλεσης */}
          <div className="pt-2 border-t border-amber-500/20 space-y-1.5">
            <label className="text-[11px] text-amber-200 font-bold block">
              Τρόπος Τέλεσης / Απειλή:
            </label>
            <input
              type="text"
              autoCapitalize="characters"
              placeholder="π.χ. ΜΕ ΧΡΗΣΗ ΣΩΜΑΤΙΚΗΣ ΒΙΑΣ ή ΜΕ ΑΠΕΙΛΗ ΟΠΛΟΥ"
              value={robberyMethod}
              onChange={e => onUpdateRobbery?.(robberyType || 'ΛΗΣΤΕΙΑ', e.target.value.toUpperCase(), robberyStolenItem)}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-950 border border-amber-400/50 rounded-xl font-semibold text-sm text-white focus:border-amber-300 focus:outline-hidden"
            />
            {/* Quick Method Chips */}
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {[
                'ΜΕ ΧΡΗΣΗ ΣΩΜΑΤΙΚΗΣ ΒΙΑΣ',
                'ΜΕ ΑΠΕΙΛΗ ΟΠΛΟΥ',
                'ΜΕ ΑΠΕΙΛΗ ΜΑΧΑΙΡΙΟΥ',
                'ΜΕ ΑΠΕΙΛΗ ΑΙΧΜΗΡΟΥ ΑΝΤΙΚΕΙΜΕΝΟΥ',
                'ΜΕ ΑΠΕΙΛΗ ΣΩΜΑΤΙΚΗΣ ΒΙΑΣ',
                'ΜΕ ΧΡΗΣΗ ΣΠΡΕΪ ΠΙΠΕΡΙΟΥ',
              ].map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdateRobbery?.(robberyType || 'ΛΗΣΤΕΙΑ', m, robberyStolenItem)}
                  className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                    robberyMethod.toUpperCase() === m
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-sm'
                      : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Τι Αφαιρέθηκε / Ποσό */}
          <div className="pt-2 border-t border-amber-500/20 space-y-1.5 bg-amber-900/30 p-2.5 rounded-xl border border-amber-500/40">
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-amber-200 font-bold flex items-center gap-1.5">
                <span>💰 Τι Αφαιρέθηκε / Ποσό:</span>
              </label>
              <span className="text-[10px] text-amber-300/90 font-mono font-bold">χρήματα ή αντικείμενα</span>
            </div>
            <input
              type="text"
              placeholder="π.χ. 50€ ή ΧΡΗΜΑΤΙΚΟ ΠΟΣΟ 100€ ή ΚΙΝΗΤΟ ΤΗΛΕΦΩΝΟ"
              value={robberyStolenItem}
              onChange={e => onUpdateRobbery?.(robberyType || 'ΛΗΣΤΕΙΑ', robberyMethod, e.target.value.toUpperCase())}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-950 border border-amber-400/60 rounded-xl font-semibold text-sm text-white focus:border-amber-300 focus:outline-hidden"
            />
            {/* Quick Stolen Chips */}
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {['20€', '50€', '100€', '200€', '500€', 'ΚΙΝΗΤΟ ΤΗΛΕΦΩΝΟ', 'ΧΡΗΜΑΤΙΚΟ ΠΟΣΟ 50€', 'ΤΣΑΝΤΑ', 'ΑΝΤΙΚΕΙΜΕΝΑ ΑΞΙΑΣ 50€'].map(item => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onUpdateRobbery?.(robberyType || 'ΛΗΣΤΕΙΑ', robberyMethod, item)}
                  className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                    robberyStolenItem === item
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-sm'
                      : 'bg-white/10 hover:bg-white/20 text-amber-100 border-amber-500/30'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Formatted Output Preview */}
          <div className="p-2 rounded-lg bg-black/40 border border-white/10 text-[11px] font-mono text-amber-300 flex items-center justify-between">
            <span className="text-slate-400 text-[10px]">Διατύπωση:</span>
            <span className="font-bold">{formatRobberyReason(robberyType, robberyMethod, robberyStolenItem)}</span>
          </div>
        </div>
      )}

      {/* 4. ΕΞΕΙΔΙΚΕΥΣΗ ΚΛΟΠΗΣ */}
      {isTheftCat && (
        <div className="p-3.5 bg-gradient-to-br from-cyan-950/80 via-slate-900/90 to-blue-950/70 border-2 border-cyan-500/60 rounded-2xl shadow-xl shadow-cyan-950/50 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-cyan-500/30">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-cyan-500/20 text-cyan-300 rounded-lg border border-cyan-400/30 text-base">
                🛒
              </span>
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <span>Εξειδίκευση: Κλοπή / Διάρρηξη</span>
                </h4>
                <p className="text-[10px] text-cyan-200/80">
                  Σημειώστε από πού (στόχος) και τι αφαιρέθηκε / αξία
                </p>
              </div>
            </div>
            <span className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-cyan-500 text-slate-950 font-black tracking-wider">
              ΕΙΔΙΚΑ ΠΕΔΙΑ
            </span>
          </div>

          {/* Είδος Κλοπής */}
          <div>
            <label className="text-[11px] text-cyan-200 font-bold block mb-1">
              Είδος Αδικήματος:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {[
                { id: 'ΚΛΟΠΗ', label: 'ΚΛΟΠΗ' },
                { id: 'ΑΠΟΠΕΙΡΑ ΚΛΟΠΗΣ', label: 'ΑΠΟΠΕΙΡΑ ΚΛΟΠΗΣ' },
                { id: 'ΔΙΑΡΡΗΞΗ', label: 'ΔΙΑΡΡΗΞΗ' },
                { id: 'ΑΠΟΠΕΙΡΑ ΔΙΑΡΡΗΞΗΣ', label: 'ΑΠΟΠΕΙΡΑ ΔΙΑΡΡΗΞΗΣ' },
                { id: 'ΚΛΟΠΗ ΤΡΟΧΟΦΟΡΟΥ', label: 'ΚΛΟΠΗ ΤΡΟΧΟΦΟΡΟΥ' },
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    let updatedFrom = theftFrom || '';
                    const isTargetDiarrixi = t.id.includes('ΔΙΑΡΡΗΞ');
                    if (isTargetDiarrixi && updatedFrom) {
                      if (updatedFrom.startsWith('ΑΠΟ ')) {
                        updatedFrom = `ΣΕ ${updatedFrom.slice(4).trim()}`;
                      } else if (!updatedFrom.startsWith('ΣΕ ')) {
                        updatedFrom = `ΣΕ ${updatedFrom}`;
                      }
                    } else if (!isTargetDiarrixi && updatedFrom) {
                      if (updatedFrom.startsWith('ΣΕ ')) {
                        updatedFrom = `ΑΠΟ ${updatedFrom.slice(3).trim()}`;
                      } else if (!updatedFrom.startsWith('ΑΠΟ ')) {
                        updatedFrom = `ΑΠΟ ${updatedFrom}`;
                      }
                    }
                    onUpdateTheft?.(t.id, updatedFrom, theftStolenItem);
                  }}
                  className={`py-1.5 px-2.5 rounded-xl border text-xs font-bold transition active:scale-95 cursor-pointer text-center ${
                    (theftType || 'ΚΛΟΠΗ').toUpperCase() === t.id
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-black shadow-md'
                      : 'bg-slate-950/70 border-white/15 text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Χώρος / Στόχος (Από / Σε) */}
          <div className="pt-2 border-t border-cyan-500/20 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-cyan-200 font-bold block">
                {(theftType || '').toUpperCase().includes('ΔΙΑΡΡΗΞ')
                  ? '📍 Σε Πού (Χώρος / Στόχος):'
                  : '📍 Από Πού (Χώρος / Στόχος):'}
              </label>
              <span className="text-[10px] text-cyan-300/80 font-mono">
                {(theftType || '').toUpperCase().includes('ΔΙΑΡΡΗΞ')
                  ? 'π.χ. ΣΕ ΚΑΤΑΣΤΗΜΑ, ΣΕ ΟΙΚΙΑ'
                  : 'π.χ. ΑΠΟ ΚΑΤΑΣΤΗΜΑ, ΑΠΟ ΟΙΚΙΑ'}
              </span>
            </div>
            <input
              type="text"
              autoCapitalize="characters"
              placeholder={
                (theftType || '').toUpperCase().includes('ΔΙΑΡΡΗΞ')
                  ? 'π.χ. ΣΕ ΚΑΤΑΣΤΗΜΑ, ΣΕ ΟΙΚΙΑ, ΣΕ ΣΟΥΠΕΡ ΜΑΡΚΕΤ'
                  : 'π.χ. ΑΠΟ ΚΑΤΑΣΤΗΜΑ, ΑΠΟ ΟΙΚΙΑ, ΑΠΟ ΣΟΥΠΕΡ ΜΑΡΚΕΤ'
              }
              value={theftFrom}
              onChange={e => onUpdateTheft?.(theftType || 'ΚΛΟΠΗ', e.target.value.toUpperCase(), theftStolenItem)}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-950 border border-cyan-400/50 rounded-xl font-semibold text-sm text-white focus:border-cyan-300 focus:outline-hidden"
            />
            {/* Quick Target Chips */}
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {(theftType || '').toUpperCase().includes('ΔΙΑΡΡΗΞ')
                ? [
                    'ΣΕ ΚΑΤΑΣΤΗΜΑ',
                    'ΣΕ ΟΙΚΙΑ',
                    'ΣΕ ΣΟΥΠΕΡ ΜΑΡΚΕΤ',
                    'ΣΕ ΑΥΤΟΚΙΝΗΤΟ',
                    'ΣΕ ΠΕΡΙΠΤΕΡΟ',
                    'ΣΕ ΦΑΡΜΑΚΕΙΟ',
                    'ΣΕ ΕΤΑΙΡΕΙΑ',
                    'ΣΕ ΑΠΟΘΗΚΗ',
                    'ΣΕ ΣΧΟΛΕΙΟ',
                  ].map(tgt => (
                    <button
                      key={tgt}
                      type="button"
                      onClick={() => onUpdateTheft?.(theftType || 'ΔΙΑΡΡΗΞΗ', tgt, theftStolenItem)}
                      className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                        theftFrom.toUpperCase() === tgt
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-black shadow-sm'
                          : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
                      }`}
                    >
                      {tgt}
                    </button>
                  ))
                : [
                    'ΑΠΟ ΚΑΤΑΣΤΗΜΑ',
                    'ΑΠΟ ΟΙΚΙΑ',
                    'ΑΠΟ ΣΟΥΠΕΡ ΜΑΡΚΕΤ',
                    'ΑΠΟ ΠΕΖΟ / ΑΤΟΜΟ',
                    'ΑΠΟ ΑΥΤΟΚΙΝΗΤΟ',
                    'ΑΠΟ ΔΙΚΥΚΛΟ',
                    'ΑΠΟ ΜΕΣΑ ΜΑΖΙΚΗΣ ΜΕΤΑΦΟΡΑΣ (ΜΜΜ)',
                    'ΑΠΟ ΠΕΡΙΠΤΕΡΟ',
                    'ΑΠΟ ΦΑΡΜΑΚΕΙΟ',
                  ].map(tgt => (
                    <button
                      key={tgt}
                      type="button"
                      onClick={() => onUpdateTheft?.(theftType || 'ΚΛΟΠΗ', tgt, theftStolenItem)}
                      className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                        theftFrom.toUpperCase() === tgt
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-black shadow-sm'
                          : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
                      }`}
                    >
                      {tgt}
                    </button>
                  ))}
            </div>
          </div>

          {/* Τι Αφαιρέθηκε (Αντικείμενα / Αξία) */}
          <div className="pt-2 border-t border-cyan-500/20 space-y-1.5 bg-cyan-900/30 p-2.5 rounded-xl border border-cyan-500/40">
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-amber-200 font-bold flex items-center gap-1.5">
                <span>📦 Τι Αφαιρέθηκε / Αξία:</span>
              </label>
              <span className="text-[10px] text-amber-300/90 font-mono font-bold">είδος ή χρηματική αξία</span>
            </div>
            <input
              type="text"
              placeholder="π.χ. ΑΝΤΙΚΕΙΜΕΝΑ ΑΞΙΑΣ 50€ ή ΚΙΝΗΤΟ ΤΗΛΕΦΩΝΟ ή ΠΟΡΤΟΦΟΛΙ"
              value={theftStolenItem}
              onChange={e => onUpdateTheft?.(theftType || 'ΚΛΟΠΗ', theftFrom, e.target.value.toUpperCase())}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-950 border border-amber-400/60 rounded-xl font-semibold text-sm text-white focus:border-amber-300 focus:outline-hidden"
            />
            {/* Quick Stolen Items */}
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {[
                'ΑΝΤΙΚΕΙΜΕΝΑ ΑΞΙΑΣ 30€',
                'ΑΝΤΙΚΕΙΜΕΝΑ ΑΞΙΑΣ 50€',
                'ΑΝΤΙΚΕΙΜΕΝΑ ΑΞΙΑΣ 100€',
                'ΧΡΗΜΑΤΙΚΟ ΠΟΣΟ 50€',
                'ΚΙΝΗΤΟ ΤΗΛΕΦΩΝΟ',
                'ΠΟΡΤΟΦΟΛΙ',
                'ΠΡΟΪΟΝΤΑ ΣΟΥΠΕΡ ΜΑΡΚΕΤ',
                'ΤΟ ΥΠ\' ΑΡΙΘΜ. ΔΙΚΥΚΛΟ',
              ].map(item => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onUpdateTheft?.(theftType || 'ΚΛΟΠΗ', theftFrom, item)}
                  className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition active:scale-95 cursor-pointer ${
                    theftStolenItem === item
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-sm'
                      : 'bg-white/10 hover:bg-white/20 text-amber-100 border-amber-500/30'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Formatted Output Preview */}
          <div className="p-2 rounded-lg bg-black/40 border border-white/10 text-[11px] font-mono text-cyan-300 flex items-center justify-between">
            <span className="text-slate-400 text-[10px]">Διατύπωση:</span>
            <span className="font-bold">{formatTheftReason(theftType, theftFrom, theftStolenItem)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
