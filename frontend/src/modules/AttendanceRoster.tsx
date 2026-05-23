import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import { useLeaves } from '../context/LeaveContext';
import {
  Clock,
  Calendar,
  AlertCircle,
  FileCheck,
  TrendingUp,
  FileSpreadsheet,
  Upload,
  CalendarDays,
  Lock,
  Plus
} from 'lucide-react';

export const AttendanceRoster: React.FC = () => {
  const {
    selectedCompany,
    currentRole,
    currentUser,
    hrConfig
  } = useSession();

  const { employees } = useEmployees();

  const {
    attendanceRecords,
    submitRegularization,
    approveRegularization,
    rejectRegularization
  } = useLeaves();

  // Active workforce
  const companyEmployees = employees.filter(e => e.companyId === selectedCompany.id);

  // States
  const [activeSubTab, setActiveSubTab] = useState<'my-logs' | 'shift-planner' | 'bulk-upload'>('my-logs');
  const [regularizeDate, setRegularizeDate] = useState('');
  const [regularizeReason, setRegularizeReason] = useState('');
  const [regularizeRecordId, setRegularizeRecordId] = useState('');

  // Bulk Upload simulator state
  const [dragActive, setDragActive] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [parsedRows, setParsedRows] = useState<number>(0);

  // Overtime calculations
  const calculateOT = (hours: number) => {
    if (hours > 9) return Math.round((hours - 9) * 100) / 100;
    return 0;
  };

  const getEmpName = (id: string) => {
    const e = employees.find(x => x.id === id);
    return e ? `${e.firstName} ${e.lastName}` : 'System';
  };

  const handleRegularizeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regularizeRecordId || !regularizeReason) {
      alert('Please select a log date and enter the reason!');
      return;
    }

    submitRegularization(regularizeRecordId, regularizeReason);
    setRegularizeRecordId('');
    setRegularizeReason('');
    alert('Regularization request raised successfully! Routed to Reporting Manager.');
  };

  // Simulated drag-and-drop uploader for biometric logs
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    // Simulate parsing of spreadsheet
    setUploadSuccess(true);
    setParsedRows(48); // Mock parsed logs
    alert('Biometric log upload completed successfully! Processed 48 attendance clocks.');
  };

  const handleFileSelector = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadSuccess(true);
      setParsedRows(32);
      alert('Biometric log parsing completed! Loaded 32 clock entries.');
    }
  };

  // Filter logs based on role
  const visibleAttendance = currentRole === 'Employee'
    ? attendanceRecords.filter(a => a.employeeId === currentUser.id)
    : attendanceRecords.filter(a => a.companyId === selectedCompany.id);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* HEADER TITLE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">Attendance processing & shifts roster</h2>
          <p className="text-xxs text-slate-400 mt-0.5">Biometric logs synchronizer, overtime indicators, and shift rosters calendars.</p>
        </div>

        {/* Sub-tabs toggles */}
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg text-xxs font-semibold shadow-inner shrink-0">
          <button
            onClick={() => setActiveSubTab('my-logs')}
            className={`px-3 py-1.5 rounded-md transition-colors ${activeSubTab === 'my-logs' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {currentRole === 'Employee' ? 'My Clock Logs' : 'All Attendance Logs'}
          </button>
          
          {(currentRole === 'Super Admin' || currentRole === 'HR Admin' || currentRole === 'HOD' || currentRole === 'Reporting Manager') && (
            <button
              onClick={() => setActiveSubTab('shift-planner')}
              className={`px-3 py-1.5 rounded-md transition-colors ${activeSubTab === 'shift-planner' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Shift Rosters Plan
            </button>
          )}

          {(currentRole === 'Super Admin' || currentRole === 'HR Admin') && (
            <button
              onClick={() => setActiveSubTab('bulk-upload')}
              className={`px-3 py-1.5 rounded-md transition-colors ${activeSubTab === 'bulk-upload' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Sync Biometrics log
            </button>
          )}
        </div>
      </div>

      {/* SUB TAB VIEWPORT 1: LOG LISTINGS */}
      {activeSubTab === 'my-logs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Logs lists table */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-2 overflow-x-auto">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">Recent Attendance Clocks Log</h3>
            <table className="w-full text-left border-collapse text-xxs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-400 uppercase">
                  {currentRole !== 'Employee' && <th className="pb-2.5">Employee</th>}
                  <th className="pb-2.5">Date</th>
                  <th className="pb-2.5">Punch In</th>
                  <th className="pb-2.5">Punch Out</th>
                  <th className="pb-2.5 text-center">Hours Worked</th>
                  <th className="pb-2.5 text-center">Overtime</th>
                  <th className="pb-2.5 text-right font-mono">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {visibleAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-400">
                      No clock records found for this period.
                    </td>
                  </tr>
                ) : (
                  visibleAttendance.map(rec => (
                    <tr key={rec.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                      {currentRole !== 'Employee' && (
                        <td className="py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          {getEmpName(rec.employeeId)}
                        </td>
                      )}
                      <td className="py-2.5 text-slate-500 font-mono">{rec.date}</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-350 font-mono">{rec.clockIn || '--:--'}</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-350 font-mono">{rec.clockOut || '--:--'}</td>
                      <td className="py-2.5 text-center text-slate-700 dark:text-slate-300 font-mono">{rec.totalHours} hrs</td>
                      <td className="py-2.5 text-center text-indigo-500 font-bold font-mono">
                        {calculateOT(rec.totalHours) > 0 ? `+${calculateOT(rec.totalHours)}h` : '-'}
                      </td>
                      <td className="py-2.5 text-right">
                        <span className={`px-2 py-0.5 rounded-full font-bold font-mono text-[9px] ${
                          rec.status === 'Present' || rec.status === 'Outdoor Duty'
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : rec.status === 'WFH'
                              ? 'bg-blue-500/10 text-blue-500'
                              : rec.status === 'Late'
                                ? 'bg-amber-500/10 text-amber-600 animate-pulse-border border border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-600'
                        }`}>
                          {rec.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Regularizations Side panel (ESS) */}
          <div className="space-y-6 lg:col-span-1">
            {currentRole === 'Employee' ? (
              <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1 flex items-center space-x-2">
                  <AlertCircle size={16} className="text-brand-500 animate-pulse" />
                  <span>Request Regularization</span>
                </h3>
                <p className="text-xxs text-slate-400 mb-4">Fix unlogged clock hours or justify late arrivals to avoid Loss of Pay (LOP).</p>
                
                <form onSubmit={handleRegularizeSubmit} className="space-y-3.5 text-xxs">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Select Missed Date</label>
                    <select
                      required
                      value={regularizeRecordId}
                      onChange={(e) => setRegularizeRecordId(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="">-- Select Date --</option>
                      {attendanceRecords
                        .filter(a => a.employeeId === currentUser.id && (a.status === 'Absent' || a.status === 'Late') && !a.regularizationRequested)
                        .map(a => (
                          <option key={a.id} value={a.id}>
                            {a.date} ({a.status})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Justification Reason *</label>
                    <textarea
                      required
                      rows={3}
                      value={regularizeReason}
                      onChange={(e) => setRegularizeReason(e.target.value)}
                      placeholder="e.g. Biometric reader did not scan properly / client meeting / outdoor site duty..."
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm"
                  >
                    Submit Regularization Request
                  </button>
                </form>
              </div>
            ) : (
              // Administrative Config limits
              <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
                  <Lock size={16} className="text-slate-400" />
                  <span>Attendance Lock Configs</span>
                </h3>
                <div className="space-y-3.5 text-xxs font-mono">
                  <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
                    <span className="text-slate-400">Sandwich Rules</span>
                    <span className="text-rose-500 font-bold">{hrConfig.sandwichRule ? 'ENABLED' : 'DISABLED'}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
                    <span className="text-slate-400">Payroll Cut-Off</span>
                    <span className="text-indigo-500 font-bold">25th of every Month</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
                    <span className="text-slate-400">Min working hours / shift</span>
                    <span className="text-slate-700 dark:text-slate-300">8.5 Hours standard</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Late Condonation allowance</span>
                    <span className="text-slate-700 dark:text-slate-300">Max 3 days / month</span>
                  </div>
                </div>
                <div className="p-2.5 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-100 dark:border-yellow-900/40 rounded-lg text-xxs text-yellow-600 leading-normal">
                  📌 Late marks exceeding professional guidelines dynamically reduce Casual Leaves or trigger LOP during salary computation runs.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB TAB VIEWPORT 2: SHIFT PLANNER MATRIX */}
      {activeSubTab === 'shift-planner' && (
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 overflow-x-auto">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Monthly Roster Shift Scheduler Plan</h3>
            <button className="px-2.5 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded text-xxs font-semibold shadow-xs flex items-center space-x-1">
              <Plus size={11} />
              <span>Define Roster Shift Map</span>
            </button>
          </div>

          <table className="w-full text-left border-collapse text-xxs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-400 uppercase">
                <th className="pb-2">Employee Name</th>
                <th className="pb-2">Designation</th>
                <th className="pb-2 text-center">Mon</th>
                <th className="pb-2 text-center">Tue</th>
                <th className="pb-2 text-center">Wed</th>
                <th className="pb-2 text-center">Thu</th>
                <th className="pb-2 text-center">Fri</th>
                <th className="pb-2 text-center">Sat</th>
                <th className="pb-2 text-center">Sun</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
              {companyEmployees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                  <td className="py-2.5 font-medium text-slate-700 dark:text-slate-250">{emp.firstName} {emp.lastName}</td>
                  <td className="py-2.5 text-slate-400 italic">Software Engineer</td>
                  {['General', 'General', 'General', 'General', 'General', 'Weekly Off', 'Weekly Off'].map((sh, idx) => (
                    <td key={idx} className="py-2.5 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold font-mono ${
                        sh === 'General'
                          ? 'bg-brand-50 dark:bg-brand-950/20 text-brand-500'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}>
                        {sh === 'General' ? 'GEN (M)' : 'OFF'}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB TAB VIEWPORT 3: BIOMETRIC RAW LOG IMPORT UTILITY */}
      {activeSubTab === 'bulk-upload' && (
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-8 max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <FileSpreadsheet size={40} className="mx-auto text-brand-500" />
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100">Biometric Excel/CSV Raw Logs Synchronization</h3>
            <p className="text-xxs text-slate-400 max-w-md mx-auto leading-normal">
              Drag and drop biometric punches text files, raw output CSVs, or standard employee lists templates to ingest attendance clocks.
            </p>
          </div>

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-brand-500 bg-brand-500/5'
                : 'border-slate-200 dark:border-slate-850 hover:border-brand-500 hover:bg-slate-50/40 dark:hover:bg-slate-900/30'
            }`}
          >
            <input
              type="file"
              id="biometric-file"
              accept=".csv,.xlsx,.txt"
              onChange={handleFileSelector}
              className="hidden"
            />
            <label htmlFor="biometric-file" className="cursor-pointer space-y-2 block">
              <Upload size={24} className="mx-auto text-slate-400" />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                {uploadSuccess ? 'Ingested successfully!' : 'Choose files or drag them here'}
              </span>
              <span className="text-xxs text-slate-400 block">
                Supports: XLSX, CSV, TXT (Maximum size 10MB)
              </span>
            </label>
          </div>

          {uploadSuccess && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-lg text-xxs text-emerald-600 flex items-center justify-between animate-fade-in">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <span>Synchronized **{parsedRows} entries** successfully mapped to employee roster files.</span>
              </div>
              <button
                onClick={() => setUploadSuccess(false)}
                className="font-bold underline uppercase"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
