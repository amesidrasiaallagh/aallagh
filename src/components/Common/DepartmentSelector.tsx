import React, { useMemo } from 'react';
import { Building2, ChevronDown } from 'lucide-react';
import {
  POLICE_SERVICE_TYPES,
  POLICE_TDEE,
  POLICE_AT,
  POLICE_AREAS,
  POLICE_YPODIEFTHYNSEIS,
  POLICE_TROXAIA,
  POLICE_GEV,
  POLICE_DEPARTMENTS,
} from '../../data/defaultData';

export type PoliceServiceType = 'Τ.Δ.Ε.Ε.' | 'Α.Τ.' | 'ΥΠ/ΝΣΗ' | 'Τ.Τ.' | 'Γ.Ε.Β.';

interface DepartmentSelectorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  className?: string;
  placeholder?: string;
  themeColor?: 'amber' | 'blue' | 'indigo' | 'emerald';
  idPrefix?: string;
}

const detectTypeFromValue = (val: string): PoliceServiceType | null => {
  const valUpper = (val || '').toUpperCase().trim();
  if (!valUpper) return null;
  if (valUpper.startsWith('Α.Τ.') || valUpper.startsWith('ΑΤ ') || valUpper.startsWith('Α.Τ ')) {
    return 'Α.Τ.';
  }
  if (
    valUpper.startsWith('Τ.Δ.Ε.Ε.') ||
    valUpper.startsWith('ΤΔΕΕ') ||
    valUpper.startsWith('Τ.Α.') ||
    valUpper.startsWith('ΤΑ ')
  ) {
    return 'Τ.Δ.Ε.Ε.';
  }
  if (
    valUpper.includes('Τ.Τ.') ||
    valUpper.includes('ΤΡΟΧΑΙΑ') ||
    valUpper.startsWith('ΤΤ ') ||
    valUpper.includes('ΤΜΗΜΑ ΤΡΟΧΑΙΑΣ') ||
    valUpper.includes('ΣΤΑΘΜΟΣ ΤΡΟΧΑΙΑΣ') ||
    valUpper.includes('ΑΤΤΙΚΗΣ ΟΔΟΥ') ||
    valUpper.includes('Π.Α.Θ.Ε.')
  ) {
    return 'Τ.Τ.';
  }
  if (
    valUpper.startsWith('ΥΠΟΔ/ΝΣΗ') ||
    valUpper.startsWith('ΥΠ/ΝΣΗ') ||
    valUpper.startsWith('ΥΠΟΔΙΕΥΘΥΝΣΗ') ||
    valUpper.startsWith('Υ.Α.') ||
    valUpper.startsWith('ΥΑ ') ||
    valUpper.startsWith('Δ.Α.Ε.Ε.Β.')
  ) {
    return 'ΥΠ/ΝΣΗ';
  }
  if (
    valUpper.includes('ΕΝΔ. ΒΙΑΣ') ||
    valUpper.includes('ΕΝΔΟΟΙΚΟΓΕΝΕΙΑΚ') ||
    valUpper.startsWith('ΓΡ. ΕΝΔ') ||
    valUpper.startsWith('ΓΡΑΦ. ΕΝΔ') ||
    valUpper.startsWith('ΓΡΑΦΕΙΟ ΕΝΔ') ||
    valUpper.startsWith('Γ.Ε.Β.') ||
    valUpper.startsWith('Γ.Α.Ε.Β.')
  ) {
    return 'Γ.Ε.Β.';
  }
  return null;
};

export const DepartmentSelector: React.FC<DepartmentSelectorProps> = ({
  value,
  onChange,
  label = 'Υπηρεσία / Τμήμα:',
  required = false,
  className = '',
  placeholder,
  themeColor = 'amber',
  idPrefix = 'dept-sel',
}) => {
  // Stable state for active service type tab
  const [selectedType, setSelectedType] = React.useState<PoliceServiceType>(() => {
    return detectTypeFromValue(value) || 'Α.Τ.';
  });

  // Sync selectedType if external value explicitly starts with a recognized prefix
  React.useEffect(() => {
    const detected = detectTypeFromValue(value);
    if (detected && detected !== selectedType) {
      setSelectedType(detected);
    }
  }, [value]);

  // Handle switching service type: keep active tab and transform or set prefix
  const handleTypeSelect = (type: PoliceServiceType) => {
    setSelectedType(type);

    const currentDetected = detectTypeFromValue(value);
    if (currentDetected && currentDetected !== type) {
      let cleanSuffix = value;
      if (currentDetected === 'Α.Τ.') {
        cleanSuffix = cleanSuffix.replace(/^Α\.Τ\.\s*|^ΑΤ\s*/i, '');
      } else if (currentDetected === 'Τ.Δ.Ε.Ε.') {
        cleanSuffix = cleanSuffix.replace(/^Τ\.Δ\.Ε\.Ε\.\s*|^ΤΔΕΕ\s*|^Τ\.Α\.\s*|^ΤΑ\s*/i, '');
      } else if (currentDetected === 'ΥΠ/ΝΣΗ') {
        cleanSuffix = cleanSuffix.replace(/^ΥΠ\/ΝΣΗ\s*|^ΥΠΟΔ\/ΝΣΗ\s*|^ΥΠΟΔΙΕΥΘΥΝΣΗ\s*/i, '');
      } else if (currentDetected === 'Γ.Ε.Β.') {
        cleanSuffix = cleanSuffix.replace(/^ΓΡ\.\s*ΕΝΔ\.\s*ΒΙΑΣ\s*|^ΓΡΑΦ\.\s*ΕΝΔ\.\s*ΒΙΑΣ\s*|^ΓΡΑΦΕΙΟ\s*ΕΝΔΟΟΙΚΟΓΕΝΕΙΑΚΗΣ\s*ΒΙΑΣ\s*|^Γ\.Ε\.Β\.\s*|^Γ\.Α\.Ε\.Β\.\s*/i, '');
      }

      if (cleanSuffix.trim()) {
        const prefix =
          type === 'Α.Τ.'
            ? 'Α.Τ. '
            : type === 'Τ.Δ.Ε.Ε.'
            ? 'Τ.Δ.Ε.Ε. '
            : type === 'ΥΠ/ΝΣΗ'
            ? 'ΥΠ/ΝΣΗ '
            : type === 'Γ.Ε.Β.'
            ? 'ΓΡ. ΕΝΔ. ΒΙΑΣ '
            : 'Τ.Τ. ';
        onChange(`${prefix}${cleanSuffix.trim()}`);
      }
    }
  };

  // Specific options based on selected service type
  const availableOptions = useMemo(() => {
    switch (selectedType) {
      case 'Τ.Δ.Ε.Ε.':
        return POLICE_TDEE;
      case 'Α.Τ.':
        return POLICE_AT;
      case 'ΥΠ/ΝΣΗ':
        return POLICE_YPODIEFTHYNSEIS;
      case 'Τ.Τ.':
        return POLICE_TROXAIA;
      case 'Γ.Ε.Β.':
        return POLICE_GEV;
      default:
        return POLICE_DEPARTMENTS;
    }
  }, [selectedType]);

  const listId = `${idPrefix}-options-list`;

  const borderFocusClasses = {
    amber: 'focus-within:border-amber-400 focus-within:ring-1 focus-within:ring-amber-400/40',
    blue: 'focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400/40',
    indigo: 'focus-within:border-indigo-400 focus-within:ring-1 focus-within:ring-indigo-400/40',
    emerald: 'focus-within:border-emerald-400 focus-within:ring-1 focus-within:ring-emerald-400/40',
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <div className="flex flex-wrap items-center justify-between gap-1">
          <label className="block text-slate-300 font-semibold text-xs sm:text-sm flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>{label}</span>
          </label>
          <span className="text-[10px] text-slate-400">
            Επιλέξτε τύπο: <strong className="text-amber-300 font-mono">Α.Τ. | Τ.Δ.Ε.Ε. | Τ.Τ. | ΥΠ/ΝΣΗ | Γ.Ε.Β.</strong>
          </span>
        </div>
      )}

      {/* Service Type Selection Pills */}
      <div className="grid grid-cols-5 gap-1 sm:gap-1.5 p-1 bg-slate-950/80 border border-white/10 rounded-xl">
        {POLICE_SERVICE_TYPES.map(st => {
          const isSelected = selectedType === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => handleTypeSelect(st.id as PoliceServiceType)}
              className={`py-1.5 px-1 sm:px-2 rounded-lg font-black text-[11px] sm:text-xs transition flex flex-col items-center justify-center text-center cursor-pointer ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20 scale-[1.02]'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
              title={st.desc}
            >
              <span className="leading-tight">{st.id}</span>
              <span
                className={`text-[9px] truncate max-w-full font-normal ${
                  isSelected ? 'text-slate-900/80 font-semibold' : 'text-slate-400'
                }`}
              >
                {st.id === 'Α.Τ.'
                  ? 'Τμήμα'
                  : st.id === 'Τ.Δ.Ε.Ε.'
                  ? 'πρ. Τ.Α.'
                  : st.id === 'Τ.Τ.'
                  ? 'Τροχαία'
                  : st.id === 'Γ.Ε.Β.'
                  ? 'Ενδ. Βία'
                  : 'Υποδ/νση'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Department Input Field with autocomplete & quick select */}
      <div
        className={`flex items-center gap-2 bg-slate-950/70 border border-white/15 rounded-xl px-3 py-1 min-h-[48px] transition ${borderFocusClasses[themeColor]}`}
      >
        <input
          type="text"
          list={listId}
          required={required}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          placeholder={
            placeholder ||
            (selectedType === 'Α.Τ.'
              ? 'Επιλέξτε από τη Λίστα ή πληκτρολογήστε Α.Τ.'
              : selectedType === 'Τ.Δ.Ε.Ε.'
              ? 'Επιλέξτε από τη Λίστα ή πληκτρολογήστε Τ.Δ.Ε.Ε.'
              : selectedType === 'Τ.Τ.'
              ? 'Επιλέξτε από τη Λίστα ή πληκτρολογήστε Τ.Τ.'
              : selectedType === 'Γ.Ε.Β.'
              ? 'Επιλέξτε από τη Λίστα Γρ. Ενδ. Βίας'
              : 'Επιλέξτε από τη Λίστα Υποδιεύθυνση')
          }
          onChange={e => {
            let val = e.target.value.toUpperCase();
            // Automatically upgrade legacy "Τ.Α." typing to "Τ.Δ.Ε.Ε."
            if (val.startsWith('Τ.Α.') || val.startsWith('ΤΑ ')) {
              val = val.replace(/^Τ\.Α\.\s*|^ΤΑ\s*/i, 'Τ.Δ.Ε.Ε. ');
            }
            const detected = detectTypeFromValue(val);
            if (detected) {
              setSelectedType(detected);
            }
            onChange(val);
          }}
          className="w-full bg-transparent text-white font-semibold text-sm sm:text-base placeholder-slate-500 focus:outline-hidden"
        />

        {/* Quick Dropdown select for all units under the chosen type */}
        <div className="relative shrink-0">
          <select
            value={value}
            onChange={e => {
              if (e.target.value) {
                const detected = detectTypeFromValue(e.target.value);
                if (detected) {
                  setSelectedType(detected);
                }
                onChange(e.target.value);
              }
            }}
            style={{ colorScheme: 'dark', backgroundColor: '#0f172a', color: '#ffffff' }}
            className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10 bg-slate-900 text-white"
            title="Επιλογή από λίστα"
          >
            <option value="" style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>-- Επιλογή {selectedType} --</option>
            {availableOptions.map(opt => (
              <option key={opt} value={opt} style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                {opt}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/15 rounded-lg text-slate-200 text-xs font-bold transition min-h-[38px] cursor-pointer active:scale-95"
          >
            <span>Λίστα</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Datalist for fast autocomplete */}
      <datalist id={listId} style={{ colorScheme: 'dark', backgroundColor: '#0f172a', color: '#ffffff' }}>
        {availableOptions.map(d => (
          <option key={d} value={d} style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
            {d}
          </option>
        ))}
      </datalist>
    </div>
  );
};
