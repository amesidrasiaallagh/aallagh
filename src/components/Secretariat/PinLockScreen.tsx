import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AmeshDrashEmblem } from '../AmeshDrashEmblem';
import { Lock, Delete, RotateCcw, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';

interface PinLockScreenProps {
  onSuccess: () => void;
  verifyPin: (pin: string) => Promise<boolean>;
  isModal?: boolean;
  onCancel?: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  onSuccess,
  verifyPin,
  isModal = false,
  onCancel,
}) => {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);
  const pinRef = useRef<string>('');
  pinRef.current = pin;
  const isVerifyingRef = useRef<boolean>(false);
  isVerifyingRef.current = isVerifying;
  const lastPressTimeRef = useRef<number>(0);

  const PIN_LENGTH = 6;

  const checkPin = useCallback(async (candidatePin: string) => {
    if (candidatePin.length !== PIN_LENGTH || isVerifyingRef.current) return;

    setIsVerifying(true);
    setError(null);
    try {
      const isValid = await verifyPin(candidatePin);
      if (isValid) {
        onSuccess();
      } else {
        setError('Λανθασμένος κωδικός PIN.');
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setTimeout(() => {
          setPin('');
        }, 400);
      }
    } catch {
      setError('Σφάλμα κατά την επαλήθευση.');
    } finally {
      setIsVerifying(false);
    }
  }, [PIN_LENGTH, onSuccess, verifyPin]);

  const handleDigitPress = useCallback((digit: string) => {
    if (isVerifyingRef.current) return;

    const now = Date.now();
    // Guard against duplicate rapid events (< 60ms)
    if (now - lastPressTimeRef.current < 60) return;
    lastPressTimeRef.current = now;

    const currentPin = pinRef.current;
    if (currentPin.length < PIN_LENGTH) {
      const newPin = currentPin + digit;
      setPin(newPin);
      setError(null);
      if (newPin.length === PIN_LENGTH) {
        checkPin(newPin);
      }
    }
  }, [PIN_LENGTH, checkPin]);

  const handleBackspace = useCallback(() => {
    if (isVerifyingRef.current) return;
    const now = Date.now();
    if (now - lastPressTimeRef.current < 60) return;
    lastPressTimeRef.current = now;

    setPin(prev => prev.slice(0, -1));
    setError(null);
  }, []);

  const handleClear = useCallback(() => {
    if (isVerifyingRef.current) return;
    setPin('');
    setError(null);
  }, []);

  // Global keyboard & NumPad listener (single source of truth for keyboard events)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // If user is focused on an external input/textarea, do not capture
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      if (isVerifyingRef.current) return;

      // Check for numeric keys (regular numbers or NumPad)
      let digit: string | null = null;
      if (e.key >= '0' && e.key <= '9') {
        digit = e.key;
      } else if (e.code && /^Numpad[0-9]$/.test(e.code)) {
        digit = e.code.replace('Numpad', '');
      }

      if (digit !== null) {
        e.preventDefault();
        handleDigitPress(digit);
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Delete' || e.code === 'NumpadDecimal') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter' || e.code === 'NumpadEnter') {
        e.preventDefault();
        if (pinRef.current.length === PIN_LENGTH) {
          checkPin(pinRef.current);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [PIN_LENGTH, checkPin, handleBackspace, handleClear, handleDigitPress]);

  return (
    <div
      className={`bg-slate-900/95 border border-white/20 backdrop-blur-2xl rounded-3xl p-5 sm:p-7 max-w-sm w-full shadow-2xl mx-auto text-center space-y-4 ${
        shake ? 'animate-shake ring-2 ring-red-500/50' : ''
      }`}
    >
      {/* Emblem & Title */}
      <div className="flex justify-center">
        <AmeshDrashEmblem size="lg" className="drop-shadow-2xl" />
      </div>

      <div className="space-y-1.5 pt-1">
        <h2 className="text-sm sm:text-base font-black text-white tracking-wider uppercase drop-shadow-sm font-sans">
          ΔΙΕΥΘΥΝΣΗ ΑΜΕΣΗΣ ΔΡΑΣΗΣ ΑΤΤΙΚΗΣ
        </h2>
        <div className="flex flex-col items-center justify-center leading-tight">
          <span className="text-[11px] text-slate-300 font-medium tracking-wide">
            Α' ΥΠ/ΝΣΗ - Α' ΑΛΛΑΓΗ ΠΕΡΙΠΟΛΙΚΩΝ
          </span>
          <span className="mt-2 px-3 py-0.5 rounded-md bg-blue-700 text-white text-[11px] font-black uppercase tracking-wider font-sans shadow-xs">
            ΓΡΑΜΜΑΤΕΙΑ
          </span>
        </div>
        <p className="text-[11px] text-slate-400 pt-1">
          Πληκτρολογήστε τον 6ψήφιο κωδικό για άμεση είσοδο
        </p>
      </div>

      {/* PIN Dots Display */}
      <div
        className="flex items-center justify-center gap-3 py-1"
      >
        {Array.from({ length: PIN_LENGTH }).map((_, idx) => {
          const isFilled = idx < pin.length;
          const isCurrent = idx === pin.length;
          return (
            <div
              key={idx}
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-all duration-200 border-2 flex items-center justify-center ${
                isFilled
                  ? 'bg-blue-500 border-blue-400 shadow-md shadow-blue-500/50 scale-110'
                  : isCurrent
                  ? 'bg-transparent border-blue-400 animate-pulse'
                  : 'bg-transparent border-blue-400/50'
              }`}
            />
          );
        })}
      </div>

      {/* Status / Error Message */}
      <div className="h-4 flex items-center justify-center">
        {isVerifying ? (
          <div className="flex items-center gap-1.5 text-xs text-blue-400 font-bold">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Επαλήθευση...</span>
          </div>
        ) : error ? (
          <div className="flex items-center gap-1 text-xs text-red-400 font-bold animate-fadeIn">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </div>
        ) : (
          <span className="text-[11px] text-slate-400">
            Εισάγετε κωδικό
          </span>
        )}
      </div>

      {/* Interactive 3x4 Numeric Keypad */}
      <div className="grid grid-cols-3 gap-2.5 pt-1">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
          <button
            key={num}
            type="button"
            disabled={isVerifying || pin.length >= PIN_LENGTH}
            onClick={() => handleDigitPress(num)}
            className="h-12 sm:h-14 bg-slate-950/80 hover:bg-slate-800 active:bg-blue-600/40 text-white font-mono text-xl sm:text-2xl font-bold rounded-2xl border border-white/10 hover:border-blue-400/50 shadow-md transition-all active:scale-95 flex items-center justify-center cursor-pointer disabled:opacity-50"
          >
            {num}
          </button>
        ))}
        {/* Clear Button (C) */}
        <button
          type="button"
          disabled={isVerifying || pin.length === 0}
          onClick={handleClear}
          className="h-12 sm:h-14 bg-slate-950/80 hover:bg-slate-800 text-amber-500/80 hover:text-amber-400 font-bold rounded-2xl border border-white/10 hover:border-amber-500/30 shadow-md transition-all active:scale-95 flex flex-col items-center justify-center gap-0.5 cursor-pointer disabled:opacity-30"
          title="Καθαρισμός"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="text-[8px] font-sans uppercase tracking-widest font-extrabold">CLEAR</span>
        </button>
        {/* Zero (0) */}
        <button
          type="button"
          disabled={isVerifying || pin.length >= PIN_LENGTH}
          onClick={() => handleDigitPress('0')}
          className="h-12 sm:h-14 bg-slate-950/80 hover:bg-slate-800 active:bg-blue-600/40 text-white font-mono text-xl sm:text-2xl font-bold rounded-2xl border border-white/10 hover:border-blue-400/50 shadow-md transition-all active:scale-95 flex items-center justify-center cursor-pointer disabled:opacity-50"
        >
          0
        </button>
        {/* Backspace Button */}
        <button
          type="button"
          disabled={isVerifying || pin.length === 0}
          onClick={handleBackspace}
          className="h-12 sm:h-14 bg-slate-950/80 hover:bg-slate-800 text-amber-500/80 hover:text-amber-400 font-bold rounded-2xl border border-white/10 hover:border-amber-500/30 shadow-md transition-all active:scale-95 flex flex-col items-center justify-center gap-0.5 cursor-pointer disabled:opacity-30"
          title="Διαγραφή τελευταίου"
        >
          <Delete className="w-4 h-4" />
          <span className="text-[8px] font-sans uppercase tracking-widest font-extrabold">DEL</span>
        </button>
      </div>

      {isModal && onCancel && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition border border-white/10 cursor-pointer"
          >
            Ακύρωση
          </button>
        </div>
      )}
    </div>
  );
};
