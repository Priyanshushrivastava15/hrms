import React, { createContext, useContext, useState, useEffect } from 'react';
import { LeaveRequest, LeaveBalance, AttendanceRecord } from '../data/mockData';
import { leaveService } from '../services/leaveService';
import { useSession } from './SessionContext';
import { auditService } from '../services/auditService';

interface LeaveContextType {
  leaveRequests: LeaveRequest[];
  leaveBalances: LeaveBalance[];
  attendanceRecords: AttendanceRecord[];
  submitLeaveRequest: (req: Omit<LeaveRequest, 'id' | 'status' | 'approverId' | 'appliedDate' | 'employeeName'>) => Promise<void>;
  approveLeaveRequest: (id: string, approverId: string, comment: string) => Promise<void>;
  rejectLeaveRequest: (id: string, approverId: string, comment: string) => Promise<void>;
  submitRegularization: (recordId: string, reason: string) => Promise<void>;
  approveRegularization: (recordId: string) => Promise<void>;
  rejectRegularization: (recordId: string) => Promise<void>;
  clockInOut: (clockType: 'in' | 'out') => Promise<void>;
}

const LeaveContext = createContext<LeaveContextType | undefined>(undefined);

export const LeaveProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

  const { currentUser, currentRole, selectedCompany, isAuthenticated } = useSession();

  // Load datasets on mount
  useEffect(() => {
    if (!isAuthenticated) {
      setLeaveRequests([]);
      setLeaveBalances([]);
      setAttendanceRecords([]);
      return;
    }
    const initData = async () => {
      let reqs = await leaveService.getLeaveRequests();
      let bals = await leaveService.getLeaveBalances();
      let att = await leaveService.getAttendanceRecords();
      const useMock = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

      if (useMock) {
        // Seed fallbacks if empty
        const { initialLeaveRequests, initialLeaveBalances, initialAttendanceRecords } = await import('../data/mockData');
        if (reqs.length === 0) {
          localStorage.setItem('hrms_leave_requests', JSON.stringify(initialLeaveRequests));
          reqs = initialLeaveRequests;
        }
        if (bals.length === 0) {
          localStorage.setItem('hrms_leave_balances', JSON.stringify(initialLeaveBalances));
          bals = initialLeaveBalances;
        }
        if (att.length === 0) {
          localStorage.setItem('hrms_attendance', JSON.stringify(initialAttendanceRecords));
          att = initialAttendanceRecords;
        }
      }

      setLeaveRequests(reqs);
      setLeaveBalances(bals);
      setAttendanceRecords(att);
    };
    initData();
  }, [isAuthenticated]);

  const addAuditLogHelper = async (module: string, action: string) => {
    const userDisplay = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'System Simulator';
    await auditService.addAuditLog(module, action, userDisplay, currentRole, selectedCompany.id);
    window.dispatchEvent(new Event('hrms_audit_log_added'));
  };

  const submitLeaveRequest = async (req: Omit<LeaveRequest, 'id' | 'status' | 'approverId' | 'appliedDate' | 'employeeName'>) => {
    // Read employees to find employee details
    const saved = localStorage.getItem('hrms_employees');
    const { mockEmployees } = await import('../data/mockData');
    const employees = saved ? JSON.parse(saved) : mockEmployees;
    const emp = employees.find((e: any) => e.id === req.employeeId);
    
    const empName = emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown Employee';
    const repManager = emp ? emp.reportingManagerId : null;

    const newReq = await leaveService.submitLeaveRequest(req, empName, repManager);
    setLeaveRequests(prev => [newReq, ...prev]);

    await addAuditLogHelper('Leave Management', `Applied leave for ${empName} (${req.leaveType}): ${req.startDate} to ${req.endDate}`);
  };

  const approveLeaveRequest = async (id: string, approverId: string, comment: string) => {
    const approved = await leaveService.approveLeaveRequest(id, approverId, comment);
    if (!approved) return;

    // Reload states
    const reqs = await leaveService.getLeaveRequests();
    const bals = await leaveService.getLeaveBalances();
    const atts = await leaveService.getAttendanceRecords();

    setLeaveRequests(reqs);
    setLeaveBalances(bals);
    setAttendanceRecords(atts);

    await addAuditLogHelper('Leave Management', `Approved Leave (ID: ${id}) for ${approved.employeeName}. Comment: ${comment}`);
  };

  const rejectLeaveRequest = async (id: string, approverId: string, comment: string) => {
    const rejected = await leaveService.rejectLeaveRequest(id, approverId, comment);
    if (!rejected) return;

    // Reload requests
    const reqs = await leaveService.getLeaveRequests();
    setLeaveRequests(reqs);

    await addAuditLogHelper('Leave Management', `Rejected Leave (ID: ${id}) for ${rejected.employeeName}. Comment: ${comment}`);
  };

  const submitRegularization = async (recordId: string, reason: string) => {
    await leaveService.submitRegularization(recordId, reason);
    const atts = await leaveService.getAttendanceRecords();
    setAttendanceRecords(atts);

    await addAuditLogHelper('Attendance Management', `Submitted attendance regularization request for Record ID ${recordId}`);
  };

  const approveRegularization = async (recordId: string) => {
    await leaveService.approveRegularization(recordId);
    const atts = await leaveService.getAttendanceRecords();
    setAttendanceRecords(atts);

    await addAuditLogHelper('Attendance Management', `Approved regularization for Record ID ${recordId}`);
  };

  const rejectRegularization = async (recordId: string) => {
    await leaveService.rejectRegularization(recordId);
    const atts = await leaveService.getAttendanceRecords();
    setAttendanceRecords(atts);

    await addAuditLogHelper('Attendance Management', `Rejected regularization for Record ID ${recordId}`);
  };

  const clockInOut = async (clockType: 'in' | 'out') => {
    if (!currentUser) return;
    const updated = await leaveService.clockInOut(currentUser.id, selectedCompany.id, clockType);
    setAttendanceRecords(updated);

    const time = new Date().toTimeString().split(' ')[0].substring(0, 5);
    await addAuditLogHelper('Attendance Management', `Clocked ${clockType === 'in' ? 'In' : 'Out'} at ${time}`);
  };

  return (
    <LeaveContext.Provider value={{
      leaveRequests,
      leaveBalances,
      attendanceRecords,
      submitLeaveRequest,
      approveLeaveRequest,
      rejectLeaveRequest,
      submitRegularization,
      approveRegularization,
      rejectRegularization,
      clockInOut
    }}>
      {children}
    </LeaveContext.Provider>
  );
};

export const useLeaves = () => {
  const context = useContext(LeaveContext);
  if (!context) throw new Error('useLeaves must be used within LeaveProvider');
  return context;
};
