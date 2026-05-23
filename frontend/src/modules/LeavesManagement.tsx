import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import { useLeaves } from '../context/LeaveContext';
import {
  Calendar,
  AlertCircle,
  FileCheck,
  CheckCircle,
  Send,
  CalendarDays,
  BadgeAlert,
  HelpCircle,
  Plus
} from 'lucide-react';

export const LeavesManagement: React.FC = () => {
  const {
    selectedCompany,
    currentRole,
    currentUser,
    hrConfig
  } = useSession();

  const { employees } = useEmployees();

  const {
    leaveRequests,
    leaveBalances,
    submitLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest
  } = useLeaves();

  // Active workforce
  const companyEmployees = employees.filter(e => e.companyId === selectedCompany.id);

  // States
  const [leaveType, setLeaveType] = useState('CL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [sandwichAlert, setSandwichAlert] = useState(false);

  // Leave balances for current user
  const myBalance = leaveBalances.find(b => b.employeeId === currentUser.id) || { CL: 0, SL: 0, EL: 0 };

  const handleDateChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);

    if (start && end && hrConfig.sandwichRule) {
      // Simulate Sandwich Rule warning if leave covers Friday and Monday (or bridges weekly off)
      const sD = new Date(start);
      const eD = new Date(end);
      const diffDays = Math.ceil((eD.getTime() - sD.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      
      // If it spans 4+ days, bridge checking
      if (diffDays >= 3) {
        setSandwichAlert(true);
      } else {
        setSandwichAlert(false);
      }
    } else {
      setSandwichAlert(false);
    }
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) {
      alert('Please fill out all leave dates and comments!');
      return;
    }

    const sD = new Date(startDate);
    const eD = new Date(endDate);
    if (sD > eD) {
      alert('End date cannot be earlier than start date!');
      return;
    }

    const diffDays = Math.ceil((eD.getTime() - sD.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Check balance
    const available = myBalance[leaveType as keyof typeof myBalance] || 0;
    if (diffDays > available) {
      alert(`Insufficient leave balance! You requested ${diffDays} days but only have ${available} days of ${leaveType} remaining.`);
      return;
    }

    submitLeaveRequest({
      employeeId: currentUser.id,
      companyId: selectedCompany.id,
      leaveType,
      startDate,
      endDate,
      days: diffDays,
      reason
    });

    // Reset Form
    setStartDate('');
    setEndDate('');
    setReason('');
    setSandwichAlert(false);
    alert(`Leave application for ${diffDays} day(s) submitted successfully! Raised to Reporting Manager.`);
  };

  // Filter requests based on role
  const visibleRequests = currentRole === 'Employee'
    ? leaveRequests.filter(r => r.employeeId === currentUser.id)
    : leaveRequests.filter(r => r.companyId === selectedCompany.id);

  // Render leave days array of May 2026 for simulated Leave Calendar
  const renderCalendarDays = () => {
    const totalDays = 31; // May
    const cells = [];
    
    // Simple calendar mapping for mock visuals
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `2026-05-${String(day).padStart(2, '0')}`;
      
      // Find if anyone is on leave this day
      const activeLeaves = leaveRequests.filter(r => {
        if (r.companyId !== selectedCompany.id || r.status !== 'Approved') return false;
        const start = new Date(r.startDate);
        const end = new Date(r.endDate);
        const current = new Date(dateStr);
        return current >= start && current <= end;
      });

      const isHoliday = [3, 10, 17, 24, 31].includes(day); // Sundays in May 2026

      cells.push(
        <div
          key={day}
          className={`h-10 rounded-lg p-1 text-[10px] flex flex-col justify-between border ${
            isHoliday
              ? 'bg-slate-100/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-400'
              : activeLeaves.length > 0
                ? 'bg-brand-50 dark:bg-brand-950/20 border-brand-200 dark:border-brand-900/60 font-semibold'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40'
          }`}
        >
          <span className="font-mono font-semibold">{day}</span>
          {activeLeaves.length > 0 && (
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 self-end block" title={`${activeLeaves.length} employee(s) on leave`} />
          )}
        </div>
      );
    }
    return cells;
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER TITLE */}
      <div>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">Leave policy & accrual balances</h2>
        <p className="text-xxs text-slate-400 mt-0.5">Define carry-forward, sandwich constraints, comp-offs checks, and view active leaves calendars.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
        
        {/* PANEL 1: LEAVE CALENDAR OVERVIEW DISPLAY */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <CalendarDays className="text-brand-500" size={16} />
              <span>Leaves & Out of Office Calendar</span>
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-500 font-bold font-mono">MAY 2026</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => <span key={w}>{w}</span>)}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {renderCalendarDays()}
          </div>

          <div className="flex items-center space-x-4 text-xxs text-slate-400 pt-2 border-t border-slate-105 dark:border-slate-800">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded bg-brand-500 inline-block" />
              <span>Approved Out of Office</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded bg-slate-100 dark:bg-slate-800 inline-block" />
              <span>Weekend / Statutory Off</span>
            </div>
          </div>
        </div>

        {/* PANEL 2: LEAVE ACTIONS (ESS vs Admin configurations) */}
        <div className="space-y-6 lg:col-span-1">
          {currentRole === 'Employee' ? (
            // ESS LEAVE SUBMISSION CARD
            <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Apply for Leave Accrual</h3>
              
              <form onSubmit={handleLeaveSubmit} className="space-y-3.5 text-xxs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Leave Category</label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="CL">Casual Leave ({myBalance.CL} remaining)</option>
                    <option value="SL">Sick Leave ({myBalance.SL} remaining)</option>
                    <option value="EL">Earned Leave ({myBalance.EL} remaining)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Start Date</label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => handleDateChange(e.target.value, endDate)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">End Date</label>
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => handleDateChange(startDate, e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                </div>

                {sandwichAlert && (
                  <div className="p-2.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-lg text-xxs text-amber-600 flex items-start space-x-1.5 leading-normal animate-fade-in">
                    <BadgeAlert size={14} className="shrink-0 text-amber-500 mt-0.5" />
                    <span>⚠️ **Sandwich constraint rule warning**: Weekly holidays bridged inside duration count as LOP or reduce leave balances automatically.</span>
                  </div>
                )}

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Reason for leave request *</label>
                  <textarea
                    required
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter reason for leave..."
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm"
                >
                  Send Leave Application
                </button>
              </form>
            </div>
          ) : (
            // ADMIN LEAVE RULE EDITOR PANEL
            <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Policy Configuration Limits</h3>
              <div className="space-y-3.5 text-xxs font-mono">
                <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
                  <span className="text-slate-400">Accrual Strategy</span>
                  <span className="text-slate-700 dark:text-slate-300">1.5 Days / month auto</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
                  <span className="text-slate-400">Carry Forward Max</span>
                  <span className="text-indigo-500 font-bold">{hrConfig.carryForwardMax} Days / year</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
                  <span className="text-slate-400">Sandwich bridge restriction</span>
                  <span className="text-rose-500 font-bold">ACTIVE (LOP applies)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Encashment Support</span>
                  <span className="text-emerald-500 font-bold">YES (At fiscal close)</span>
                </div>
              </div>
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-lg text-xxs text-slate-500 dark:text-slate-400 leading-normal">
                📝 Changes to policy variables immediately alter limits and re-evaluate approvals engine workflows criteria.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PANEL 3: DYNAMIC APPLICATION LISTS (Auditing trail) */}
      <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 overflow-x-auto">
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">Leave Application Workflows Logs</h3>
        <table className="w-full text-left border-collapse text-xxs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-400 uppercase">
              <th className="pb-2">Employee Name</th>
              <th className="pb-2">Leave Category</th>
              <th className="pb-2">From Date</th>
              <th className="pb-2">To Date</th>
              <th className="pb-2 text-center">Days</th>
              <th className="pb-2">Comments Justification</th>
              <th className="pb-2 text-right">Status</th>
              {currentRole !== 'Employee' && <th className="pb-2 text-right">Actions Workflow</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
            {visibleRequests.map(req => (
              <tr key={req.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                <td className="py-2.5 font-medium text-slate-700 dark:text-slate-200">{req.employeeName}</td>
                <td className="py-2.5"><span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold font-mono">{req.leaveType}</span></td>
                <td className="py-2.5 font-mono text-slate-500">{req.startDate}</td>
                <td className="py-2.5 font-mono text-slate-500">{req.endDate}</td>
                <td className="py-2.5 text-center font-mono text-slate-700 dark:text-slate-300">{req.days} Day(s)</td>
                <td className="py-2.5 text-slate-500 italic max-w-xs truncate">"{req.reason}" {req.approverComments && <span className="text-slate-400 block text-[10px]">Reply: {req.approverComments}</span>}</td>
                <td className="py-2.5 text-right">
                  <span className={`px-2 py-0.5 rounded-full font-bold font-mono text-[9px] ${
                    req.status === 'Approved'
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : req.status === 'Pending'
                        ? 'bg-amber-500/10 text-amber-600 animate-pulse'
                        : 'bg-rose-500/10 text-rose-600'
                  }`}>
                    {req.status.toUpperCase()}
                  </span>
                </td>
                {currentRole !== 'Employee' && (
                  <td className="py-2.5 text-right space-x-1.5 whitespace-nowrap">
                    {req.status === 'Pending' ? (
                      <>
                        <button
                          onClick={() => {
                            approveLeaveRequest(req.id);
                            alert(`Approved leave request for ${req.employeeName}`);
                          }}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-semibold transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            rejectLeaveRequest(req.id);
                            alert(`Rejected leave request for ${req.employeeName}`);
                          }}
                          className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] font-semibold transition-colors"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-slate-400 italic text-[10px]">Actioned</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
