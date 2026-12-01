import React, { useState, useEffect } from 'react';
import { Clock, Check } from 'lucide-react';
import { getCurrentTime24, formatTo24Hour } from '../../utils/textUtils';

interface TimeInput24Props {
  value: string;
  onChange: (time: string) => void;
  required?: boolean;
  label?: string;
  themeColor?: 'amber' | 'red' | 'emerald' | 'blue' | 'slate';
  className?: string;
}

export const TimeInput24: React.FC<TimeInput24Props> = ({
  value,
  onChange,
  required = true,
  label = 'Ώρα (24ωρο):',
  themeColor = 'amber',
  className = '',
}) => {
  // Normalize initial value to strict HH:mm
  const normalized = formatTo24Hour(value) || getCurrentTime24();
  const [displayValue, setDisplayValue] = useState(normalized);

  useEffect(() => {
    const clean = formatTo24Hour(value);
    setDisplayValue(clean || '00:00');
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/[^0-9:]/g, '');
    
    // Auto-insert colon if user types digits without colon e.g. 1430 -> 14:30
    if (raw.length === 3 && !raw.includes(':')) {
      raw = raw.slice(0, 2) + ':' + raw.slice(2);
    } else if (raw.length === 4 && !raw.includes(':')) {
      raw = raw.slice(0, 2) + ':' + raw.slice(2, 4);
    }

    if (raw.length > 5) {
      raw = raw.slice(0, 5);
    }

    setDisplayValue(raw);

    // If valid format HH:mm, trigger onChange
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(raw)) {
      onChange(raw);
    }
  };

  const handleBlur = () => {
    // Validate on blur and format cleanly
    const formatted = formatTo24Hour(displayValue);
    setDisplayValue(formatted);
    onChange(formatted);
  };

  const setNow = () => {
    const now24 = getCurrentTime24();
    setDisplayValue(now24);
    onChange(now24);
  };

  const borderFocusClasses = {
    amber: 'focus-within:border-amber-400 focus-within:ring-1 focus-within:ring-amber-400/30',
    red: 'focus-within:border-red-400 focus-within:ring-1 focus-within:ring-red-400/30',
    emerald: 'focus-within:border-emerald-400 focus-within:ring-1 focus-within:ring-emerald-400/30',
    blue: 'focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400/30',
    slate: 'focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400/30',
  };

  const buttonClasses = {
    amber: 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-400/30',
    red: 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border-red-400/30',
    emerald: 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-400/30',
    blue: 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border-blue-400/30',
    slate: 'bg-slate-500/20 hover:bg-slate-500/30 text-slate-300 border-slate-400/30',
  };

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label className="block text-slate-300 font-semibold text-xs sm:text-sm">
          {label}
        </label>
      )}
      <div
        className={`flex items-center gap-2 bg-slate-950/80 border border-white/20 rounded-xl px-3 py-1.5 min-h-[48px] transition ${borderFocusClasses[themeColor]}`}
      >
        <Clock className="w-5 h-5 text-slate-400 shrink-0" />
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-2][0-9]:[0-5][0-9]"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="π.χ. 14:30"
          value={displayValue}
          onChange={handleInputChange}
          onBlur={handleBlur}
          required={required}
          maxLength={5}
          className="w-full bg-transparent font-mono font-black text-lg sm:text-xl text-white placeholder-slate-500 focus:outline-hidden tracking-wider"
        />
        <button
          type="button"
          onClick={setNow}
          title="Ορισμός τρέχουσας ώρας"
          className={`shrink-0 px-3 py-1.5 text-xs font-bold rounded-lg border transition active:scale-95 flex items-center gap-1 select-none min-h-[36px] ${buttonClasses[themeColor]}`}
        >
          <span>Τώρα</span>
        </button>
      </div>
    </div>
  );
};
