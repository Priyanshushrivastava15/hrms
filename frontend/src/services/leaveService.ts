import { LeaveRequest, LeaveBalance, AttendanceRecord } from '../data/mockData';
import { getServiceUrl } from './config';

const BASE_URL = getServiceUrl(import.meta.env.VITE_LEAVE_SERVICE_URL, 'http://localhost:5002/api');
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

/**
 * Service to interact with the Leave & Attendance Microservice.
 */
export const leaveService = {
  async getLeaveRequests(): Promise<LeaveRequest[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_leave_requests');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/leave-requests`);
    if (!res.ok) throw new Error('Failed to fetch leave requests');
    return res.json();
  },

  async saveLeaveRequests(requests: LeaveRequest[]): Promise<void> {
    if (USE_MOCK) {
      localStorage.setItem('hrms_leave_requests', JSON.stringify(requests));
    }
  },

  async getLeaveBalances(): Promise<LeaveBalance[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_leave_balances');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/leave-balances`);
    if (!res.ok) throw new Error('Failed to fetch leave balances');
    return res.json();
  },

  async saveLeaveBalances(balances: LeaveBalance[]): Promise<void> {
    if (USE_MOCK) {
      localStorage.setItem('hrms_leave_balances', JSON.stringify(balances));
    }
  },

  async getAttendanceRecords(): Promise<AttendanceRecord[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_attendance');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/attendance`);
    if (!res.ok) throw new Error('Failed to fetch attendance records');
    return res.json();
  },

  async saveAttendanceRecords(records: AttendanceRecord[]): Promise<void> {
    if (USE_MOCK) {
      localStorage.setItem('hrms_attendance', JSON.stringify(records));
    }
  },

  /**
   * Applies for a new leave request
   */
  async submitLeaveRequest(
    req: Omit<LeaveRequest, 'id' | 'status' | 'approverId' | 'appliedDate' | 'employeeName'>,
    employeeName: string,
    reportingManagerId: string | null
  ): Promise<LeaveRequest> {
    if (USE_MOCK) {
      const requests = await this.getLeaveRequests();
      const newReq: LeaveRequest = {
        ...req,
        id: `leave_${Date.now()}`,
        employeeName,
        status: 'Pending',
        approverId: reportingManagerId || 'emp_super_admin',
        appliedDate: new Date().toISOString().split('T')[0]
      };
      
      await this.saveLeaveRequests([newReq, ...requests]);
      return newReq;
    }
    const res = await fetch(`${BASE_URL}/leave-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...req,
        employeeName,
        reportingManagerId,
      }),
    });
    if (!res.ok) throw new Error('Failed to submit leave request');
    return res.json();
  },

  /**
   * Approves a leave request and updates balance and attendance
   */
  async approveLeaveRequest(id: string, approverId: string, comment: string): Promise<LeaveRequest | null> {
    if (USE_MOCK) {
      const requests = await this.getLeaveRequests();
      const req = requests.find(r => r.id === id);
      if (!req) return null;

      // Deduct leave balance
      const balances = await this.getLeaveBalances();
      const updatedBalances = balances.map(bal => {
        if (bal.employeeId === req.employeeId) {
          const type = req.leaveType as keyof LeaveBalance;
          if (bal[type] !== undefined) {
            return {
              ...bal,
              [type]: Math.max(0, (bal[type] as number) - req.days)
            };
          }
        }
        return bal;
      });
      await this.saveLeaveBalances(updatedBalances);

      // Approve status
      const updatedRequests = requests.map(r => r.id === id ? { ...r, status: 'Approved' as const, approverComments: comment } : r);
      await this.saveLeaveRequests(updatedRequests);

      // Sync attendance records
      const start = new Date(req.startDate);
      const end = new Date(req.endDate);
      const dateStrings: string[] = [];
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        dateStrings.push(d.toISOString().split('T')[0]);
      }

      const attendance = await this.getAttendanceRecords();
      const updatedAttendance = [...attendance];
      
      dateStrings.forEach(dStr => {
        const idx = updatedAttendance.findIndex(a => a.employeeId === req.employeeId && a.date === dStr);
        if (idx !== -1) {
          updatedAttendance[idx] = {
            ...updatedAttendance[idx],
            status: 'Present',
            clockIn: '09:00',
            clockOut: '18:00',
            totalHours: 9.0
          };
        } else {
          updatedAttendance.push({
            id: `att_${Date.now()}_${Math.random()}`,
            employeeId: req.employeeId,
            companyId: req.companyId,
            date: dStr,
            clockIn: '09:00',
            clockOut: '18:00',
            totalHours: 9.0,
            status: 'WFH',
            regularizationRequested: false
          });
        }
      });
      await this.saveAttendanceRecords(updatedAttendance);

      return { ...req, status: 'Approved', approverComments: comment };
    }
    const res = await fetch(`${BASE_URL}/leave-requests/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approverId, comment }),
    });
    if (!res.ok) throw new Error('Failed to approve leave request');
    return res.json();
  },

  /**
   * Rejects a leave request
   */
  async rejectLeaveRequest(id: string, approverId: string, comment: string): Promise<LeaveRequest | null> {
    if (USE_MOCK) {
      const requests = await this.getLeaveRequests();
      const req = requests.find(r => r.id === id);
      if (!req) return null;

      const updatedRequests = requests.map(r => r.id === id ? { ...r, status: 'Rejected' as const, approverComments: comment } : r);
      await this.saveLeaveRequests(updatedRequests);
      return { ...req, status: 'Rejected', approverComments: comment };
    }
    const res = await fetch(`${BASE_URL}/leave-requests/${id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approverId, comment }),
    });
    if (!res.ok) throw new Error('Failed to reject leave request');
    return res.json();
  },

  /**
   * Submits attendance regularization request
   */
  async submitRegularization(recordId: string, reason: string): Promise<void> {
    if (USE_MOCK) {
      const attendance = await this.getAttendanceRecords();
      const updated = attendance.map(r => r.id === recordId ? {
        ...r,
        regularizationRequested: true,
        regularizationReason: reason,
        regularizationStatus: 'Pending' as const
      } : r);
      await this.saveAttendanceRecords(updated);
      return;
    }
    const res = await fetch(`${BASE_URL}/attendance/${recordId}/regularize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) throw new Error('Failed to submit regularization');
  },

  /**
   * Approves regularization
   */
  async approveRegularization(recordId: string): Promise<void> {
    if (USE_MOCK) {
      const attendance = await this.getAttendanceRecords();
      const updated = attendance.map(r => r.id === recordId ? {
        ...r,
        status: 'Present' as const,
        clockIn: '09:00',
        clockOut: '18:00',
        totalHours: 9.0,
        regularizationStatus: 'Approved' as const
      } : r);
      await this.saveAttendanceRecords(updated);
      return;
    }
    const res = await fetch(`${BASE_URL}/attendance/${recordId}/approve-regularization`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to approve regularization');
  },

  /**
   * Rejects regularization
   */
  async rejectRegularization(recordId: string): Promise<void> {
    if (USE_MOCK) {
      const attendance = await this.getAttendanceRecords();
      const updated = attendance.map(r => r.id === recordId ? {
        ...r,
        regularizationStatus: 'Rejected' as const
      } : r);
      await this.saveAttendanceRecords(updated);
      return;
    }
    const res = await fetch(`${BASE_URL}/attendance/${recordId}/reject-regularization`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to reject regularization');
  },

  /**
   * Clock in or clock out logic
   */
  async clockInOut(employeeId: string, companyId: string, clockType: 'in' | 'out'): Promise<AttendanceRecord[]> {
    if (USE_MOCK) {
      const attendance = await this.getAttendanceRecords();
      const today = new Date().toISOString().split('T')[0];
      const time = new Date().toTimeString().split(' ')[0].substring(0, 5);

      if (clockType === 'in') {
        const newRec: AttendanceRecord = {
          id: `att_${Date.now()}`,
          employeeId,
          companyId,
          date: today,
          clockIn: time,
          clockOut: null,
          totalHours: 0,
          status: 'Present',
          regularizationRequested: false
        };
        const updated = [newRec, ...attendance];
        await this.saveAttendanceRecords(updated);
        return updated;
      } else {
        const updated = attendance.map(r => {
          if (r.employeeId === employeeId && r.date === today) {
            const inTime = r.clockIn || '09:00';
            const [inH, inM] = inTime.split(':').map(Number);
            const [outH, outM] = time.split(':').map(Number);
            const diffHours = (outH * 60 + outM - (inH * 60 + inM)) / 60;
            return {
              ...r,
              clockOut: time,
              totalHours: Math.round(diffHours * 100) / 100,
              status: diffHours >= 8.5 ? ('Present' as const) : ('Half Day' as const)
            };
          }
          return r;
        });
        await this.saveAttendanceRecords(updated);
        return updated;
      }
    }
    const res = await fetch(`${BASE_URL}/attendance/clock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId, companyId, clockType }),
    });
    if (!res.ok) throw new Error('Failed to clock in/out');
    return res.json();
  }
};
