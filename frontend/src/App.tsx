// src/App.tsx

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SessionProvider, useSession } from './context/SessionContext';
import { EmployeeProvider } from './context/EmployeeContext';
import { LeaveProvider } from './context/LeaveContext';
import { PayrollProvider } from './context/PayrollContext';
import { HelpdeskProvider } from './context/HelpdeskContext';
import { AssetProvider } from './context/AssetContext';
import { AuditProvider } from './context/AuditContext';
import { Layout } from './components/Layout';
import { AIChatbot } from './components/AIChatbot';
import { Login } from './components/Login';

// Core HRMS module imports
import { AnalyticsDashboard } from './modules/AnalyticsDashboard';
import { OnboardingManagement } from './modules/OnboardingManagement';
import { EmployeeMaster } from './modules/EmployeeMaster';
import { AttendanceRoster } from './modules/AttendanceRoster';
import { LeavesManagement } from './modules/LeavesManagement';
import { PayrollEngine } from './modules/PayrollEngine';
import { HelpdeskTicketing } from './modules/HelpdeskTicketing';
import { LettersModule } from './modules/LettersModule';
import { AssetDirectory } from './modules/AssetDirectory';
import { ComplianceLogs } from './modules/ComplianceLogs';
import { ConfigsSetup } from './modules/ConfigsSetup';
import { CommunicationHub } from './modules/CommunicationHub';

const AppContent: React.FC = () => {
  const { isAuthenticated, mustReset } = useSession();

  if (!isAuthenticated || mustReset) {
    return <Login />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/dashboard" element={<AnalyticsDashboard />} />
        <Route path="/onboarding" element={<OnboardingManagement />} />
        <Route path="/employees" element={<EmployeeMaster />} />
        <Route path="/attendance" element={<AttendanceRoster />} />
        <Route path="/leaves" element={<LeavesManagement />} />
        <Route path="/payroll" element={<PayrollEngine />} />
        <Route path="/helpdesk" element={<HelpdeskTicketing />} />
        <Route path="/letters" element={<LettersModule />} />
        <Route path="/assets" element={<AssetDirectory />} />
        <Route path="/compliance" element={<ComplianceLogs />} />
        <Route path="/communication" element={<CommunicationHub />} />
        <Route path="/settings" element={<ConfigsSetup />} />
        {/* Default catch-all redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>

      {/* Floatable NLP Copilot AI Assistant */}
      <AIChatbot />
    </Layout>
  );
};

function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <EmployeeProvider>
          <LeaveProvider>
            <PayrollProvider>
              <HelpdeskProvider>
                <AssetProvider>
                  <AuditProvider>
                    <AppContent />
                  </AuditProvider>
                </AssetProvider>
              </HelpdeskProvider>
            </PayrollProvider>
          </LeaveProvider>
        </EmployeeProvider>
      </SessionProvider>
    </BrowserRouter>
  );
}

export default App;

