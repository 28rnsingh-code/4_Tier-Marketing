/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { MismatchAlertModal } from './components/common/MismatchAlertModal';
import { LoginModal } from './components/auth/LoginModal';
import { SuperAdminDashboard } from './components/superadmin/SuperAdminDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { DistributorDashboard } from './components/distributor/DistributorDashboard';
import { SalesExecutiveDashboard } from './components/sales/SalesExecutiveDashboard';
import { HomePage } from './components/pages/HomePage';
import { QuoteCalculatorPage } from './components/pages/QuoteCalculatorPage';
import { Smartphone } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { currentUser, isMobileView, toggleMobileView, activePage } = useApp();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalInitialTab, setLoginModalInitialTab] = useState<'register_key' | 'new_enterprise' | 'signin'>('register_key');
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);

  const openAuthModal = (tab: 'register_key' | 'new_enterprise' | 'signin' = 'register_key') => {
    setLoginModalInitialTab(tab);
    setIsLoginModalOpen(true);
  };

  const renderDashboard = () => {
    switch (currentUser.role) {
      case 'super_admin':
        return <SuperAdminDashboard onOpenMismatchModal={() => setIsAlertModalOpen(true)} />;
      case 'admin':
        return <AdminDashboard onOpenMismatchModal={() => setIsAlertModalOpen(true)} />;
      case 'distributor':
        return <DistributorDashboard onOpenMismatchModal={() => setIsAlertModalOpen(true)} />;
      case 'sales_executive':
        return <SalesExecutiveDashboard />;
      default:
        return <AdminDashboard onOpenMismatchModal={() => setIsAlertModalOpen(true)} />;
    }
  };

  const renderActiveView = () => {
    switch (activePage) {
      case 'home':
        return <HomePage onOpenAuthModal={openAuthModal} />;
      case 'quote':
        return <QuoteCalculatorPage />;
      case 'app':
      default:
        if (isMobileView) {
          return (
            <div className="flex flex-col items-center justify-center py-4">
              <div className="flex items-center gap-2 mb-4 px-4 py-1.5 bg-white rounded-full border border-[#E5DDD0] text-xs font-semibold text-[#111111] shadow-sm">
                <Smartphone className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>Mobile Field App Preview (390px × 844px)</span>
                <button
                  onClick={toggleMobileView}
                  className="text-[#6D28D9] hover:underline ml-2 cursor-pointer"
                >
                  Switch to Web Portal
                </button>
              </div>

              <div className="w-full max-w-[420px] bg-white rounded-[44px] p-3.5 shadow-xl border-4 border-[#DDD6FE] relative">
                <div className="w-28 h-3.5 bg-[#F3ECE1] rounded-full mx-auto mb-2.5 flex items-center justify-center">
                  <div className="w-10 h-1 bg-[#C4B5FD] rounded-full" />
                </div>

                <div className="bg-[#FAF6F0] rounded-[34px] p-4 max-h-[780px] overflow-y-auto border border-[#EFE8DC] text-[#111111]">
                  {renderDashboard()}
                </div>

                <div className="w-28 h-1 bg-[#DDD6FE] rounded-full mx-auto mt-3" />
              </div>
            </div>
          );
        }
        return <div>{renderDashboard()}</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#111111] flex flex-col font-sans selection:bg-[#6D28D9] selection:text-white">
      <Header
        onOpenLoginModal={() => openAuthModal('register_key')}
        onOpenMismatchModal={() => setIsAlertModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8 pb-24 lg:pb-8">
        {renderActiveView()}
      </main>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        initialTab={loginModalInitialTab}
      />
      <MismatchAlertModal isOpen={isAlertModalOpen} onClose={() => setIsAlertModalOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
