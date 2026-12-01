import React, { useState } from 'react';
import { ShiftProvider, useShift } from './context/ShiftContext';
import { Header } from './components/Header';
import { ControlCenter } from './components/Secretariat/ControlCenter';
import { PatrolPortal } from './components/Portal/PatrolPortal';
import { PinLockScreen } from './components/Secretariat/PinLockScreen';
import { ShiftManagerModal } from './components/Secretariat/ShiftManagerModal';
import { CentralShiftMenuModal } from './components/Secretariat/CentralShiftMenuModal';

function MainLayout() {
  const { activeRole, isPortalLink, isSecretariatAuth, verifySecretariatPin } = useShift();

  const [showShiftManagerModal, setShowShiftManagerModal] = useState(false);
  const [shiftManagerMode, setShiftManagerMode] = useState<'REGISTER' | 'EDIT'>('REGISTER');
  const [showCentralMenu, setShowCentralMenu] = useState(false);

  const handleOpenShiftManager = (mode: 'REGISTER' | 'EDIT') => {
    setShiftManagerMode(mode);
    setShowShiftManagerModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white antialiased">
      {/* Dynamic Header */}
      <Header
        onOpenShiftManager={handleOpenShiftManager}
        onOpenCentralMenu={() => setShowCentralMenu(true)}
      />

      {/* Main Viewport Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5">
        {isPortalLink || activeRole === 'PATROL' ? (
          <PatrolPortal />
        ) : !isSecretariatAuth ? (
          <div className="flex-1 flex items-center justify-center py-12">
            <div className="w-full max-w-md">
              <PinLockScreen
                verifyPin={verifySecretariatPin}
                onSuccess={() => {}}
                isModal={false}
              />
            </div>
          </div>
        ) : (
          <ControlCenter />
        )}
      </main>

      {/* Persistent Modals */}
      <ShiftManagerModal
        isOpen={showShiftManagerModal}
        onClose={() => setShowShiftManagerModal(false)}
        mode={shiftManagerMode}
      />

      <CentralShiftMenuModal
        isOpen={showCentralMenu}
        onClose={() => setShowCentralMenu(false)}
        onOpenRegisterShift={() => handleOpenShiftManager('REGISTER')}
      />

      {/* Footer */}
      <footer className="bg-slate-950/80 border-t border-white/5 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Ελληνική Αστυνομία • Διεύθυνση Άμεσης Δράσης Αττικής • Α' Υποδιεύθυνση Περιπολικών
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Α' Αλλαγή Περιπολικών &copy; 2026
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ShiftProvider>
      <MainLayout />
    </ShiftProvider>
  );
}
