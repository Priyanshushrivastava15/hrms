import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuditLog } from '../data/mockData';
import { auditService } from '../services/auditService';
import { useSession } from './SessionContext';

interface AuditContextType {
  auditLogs: AuditLog[];
  addAuditLog: (module: string, action: string) => Promise<void>;
}

const AuditContext = createContext<AuditContextType | undefined>(undefined);

export const AuditProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const { currentUser, currentRole, selectedCompany, isAuthenticated } = useSession();

  const reloadLogs = async () => {
    let list = await auditService.getAuditLogs();
    const useMock = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
    if (list.length === 0 && useMock) {
      // Seed default
      const { initialAuditLogs } = await import('../data/mockData');
      localStorage.setItem('hrms_audit_logs', JSON.stringify(initialAuditLogs));
      list = initialAuditLogs;
    }
    setAuditLogs(list);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setAuditLogs([]);
      return;
    }
    reloadLogs();

    // Listen to log additions from other decoupled contexts
    const handleLogAdded = () => {
      reloadLogs();
    };

    window.addEventListener('hrms_audit_log_added', handleLogAdded);
    return () => {
      window.removeEventListener('hrms_audit_log_added', handleLogAdded);
    };
  }, [isAuthenticated]);

  const addAuditLog = async (module: string, action: string) => {
    const userDisplay = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'System Simulator';
    const newLog = await auditService.addAuditLog(module, action, userDisplay, currentRole, selectedCompany.id);
    setAuditLogs(prev => [newLog, ...prev].slice(0, 100));
  };

  return (
    <AuditContext.Provider value={{ auditLogs, addAuditLog }}>
      {children}
    </AuditContext.Provider>
  );
};

export const useAudits = () => {
  const context = useContext(AuditContext);
  if (!context) throw new Error('useAudits must be used within AuditProvider');
  return context;
};
