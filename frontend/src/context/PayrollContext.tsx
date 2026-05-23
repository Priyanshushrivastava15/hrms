import React, { createContext, useContext, useState, useEffect } from 'react';
import { PayrollRun, Payslip } from '../data/mockData';
import { payrollService } from '../services/payrollService';
import { employeeService } from '../services/employeeService';
import { leaveService } from '../services/leaveService';
import { useSession } from './SessionContext';
import { auditService } from '../services/auditService';

interface PayrollContextType {
  payrollRuns: PayrollRun[];
  payslips: Payslip[];
  processPayroll: (month: string, processedBy: string) => Promise<void>;
  lockPayroll: (runId: string) => Promise<void>;
}

const PayrollContext = createContext<PayrollContextType | undefined>(undefined);

export const PayrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const { currentUser, currentRole, selectedCompany, isAuthenticated } = useSession();

  useEffect(() => {
    if (!isAuthenticated) {
      setPayrollRuns([]);
      setPayslips([]);
      return;
    }
    const fetchPayroll = async () => {
      const runs = await payrollService.getPayrollRuns();
      const slips = await payrollService.getPayslips();
      setPayrollRuns(runs);
      setPayslips(slips);
    };
    fetchPayroll();
  }, [isAuthenticated]);

  const addAuditLogHelper = async (module: string, action: string) => {
    const userDisplay = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'System Simulator';
    await auditService.addAuditLog(module, action, userDisplay, currentRole, selectedCompany.id);
    window.dispatchEvent(new Event('hrms_audit_log_added'));
  };

  const processPayroll = async (month: string, processedBy: string) => {
    // Read employees and attendance from services to compute
    const allEmps = await employeeService.getEmployees();
    const attendance = await leaveService.getAttendanceRecords();

    const { run, slips } = await payrollService.processPayroll(
      selectedCompany.id,
      month,
      processedBy,
      allEmps,
      attendance
    );

    setPayrollRuns(prev => [run, ...prev]);
    setPayslips(prev => [...slips, ...prev]);

    await addAuditLogHelper(
      'Payroll',
      `Processed salary payroll run for ${month}. Total Gross: ₹${run.totalGross.toLocaleString()}, Net: ₹${run.totalNet.toLocaleString()}`
    );
  };

  const lockPayroll = async (runId: string) => {
    await payrollService.lockPayroll(runId);
    const updatedRuns = await payrollService.getPayrollRuns();
    setPayrollRuns(updatedRuns);

    await addAuditLogHelper('Payroll', `Locked and closed payroll processing run ID: ${runId}`);
  };

  return (
    <PayrollContext.Provider value={{ payrollRuns, payslips, processPayroll, lockPayroll }}>
      {children}
    </PayrollContext.Provider>
  );
};

export const usePayroll = () => {
  const context = useContext(PayrollContext);
  if (!context) throw new Error('usePayroll must be used within PayrollProvider');
  return context;
};
