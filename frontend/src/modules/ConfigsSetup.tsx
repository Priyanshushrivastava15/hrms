import React, { useState, useCallback } from 'react';
import { useSession } from '../context/SessionContext';
import {
  Settings,
  Building,
  Clock,
  Layers,
  CalendarDays,
  Bell,
  Plus,
  Trash2,
  CheckCircle,
  XCircle
} from 'lucide-react';

// ─── Toast System ─────────────────────────────────────────────────────────────
interface Toast { id: string; type: 'success' | 'error' | 'info'; message: string; }
const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = useCallback((type: Toast['type'], message: string) => {
    const id = `toast_${Date.now()}`;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);
  return { toasts, addToast };
};
const ToastContainer: React.FC<{ toasts: Toast[] }> = ({ toasts }) => (
  <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
    {toasts.map(t => (
      <div key={t.id} className={`flex items-center space-x-2.5 px-4 py-3 rounded-xl shadow-2xl border text-xs font-semibold animate-fade-in max-w-xs pointer-events-auto backdrop-blur-sm ${
        t.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300' :
        t.type === 'error' ? 'bg-rose-950/90 border-rose-500/30 text-rose-300' :
        'bg-indigo-950/90 border-indigo-500/30 text-indigo-300'
      }`}>
        {t.type === 'success' ? <CheckCircle size={14} /> : t.type === 'error' ? <XCircle size={14} /> : <Clock size={14} />}
        <span>{t.message}</span>
      </div>
    ))}
  </div>
);

// ─── Default Holiday List ──────────────────────────────────────────────────────
const defaultHolidays = [
  { id: 'h1', name: 'Republic Day', date: '2026-01-26', type: 'National' },
  { id: 'h2', name: 'Holi', date: '2026-03-13', type: 'Festival' },
  { id: 'h3', name: 'Good Friday', date: '2026-04-03', type: 'National' },
  { id: 'h4', name: 'Ram Navami', date: '2026-04-17', type: 'Festival' },
  { id: 'h5', name: 'Independence Day', date: '2026-08-15', type: 'National' },
  { id: 'h6', name: 'Ganesh Chaturthi', date: '2026-08-23', type: 'Festival' },
  { id: 'h7', name: 'Gandhi Jayanti', date: '2026-10-02', type: 'National' },
  { id: 'h8', name: 'Diwali', date: '2026-10-29', type: 'Festival' },
  { id: 'h9', name: 'Christmas Day', date: '2026-12-25', type: 'National' },
];

export const ConfigsSetup: React.FC = () => {
  const { hrConfig, setHrConfig } = useSession();
  const { toasts, addToast } = useToast();

  // Policy states
  const [probation, setProbation] = useState(String(hrConfig.probationMonths));
  const [minWage, setMinWage] = useState(String(hrConfig.minWageDaily));
  const [sandwich, setSandwich] = useState(hrConfig.sandwichRule);
  const [carryForward, setCarryForward] = useState(String(hrConfig.carryForwardMax));

  // Tab
  const [activeConfigTab, setActiveConfigTab] = useState<'policy' | 'masters' | 'holidays' | 'notifications'>('policy');

  // Holiday master state
  const [holidays, setHolidays] = useState(defaultHolidays);
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayType, setNewHolidayType] = useState<'National' | 'Festival' | 'Optional'>('National');

  // Notification settings state
  const [notifBirthday, setNotifBirthday] = useState(true);
  const [notifAnniversary, setNotifAnniversary] = useState(true);
  const [notifPayslip, setNotifPayslip] = useState(true);
  const [notifLeaveApproval, setNotifLeaveApproval] = useState(true);
  const [notifTicketUpdate, setNotifTicketUpdate] = useState(true);
  const [notifNewJoiner, setNotifNewJoiner] = useState(true);

  const handleSaveConfigs = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(probation) < 1 || Number(probation) > 24) {
      addToast('error', 'Probation period must be between 1 and 24 months.');
      return;
    }
    if (Number(carryForward) < 0 || Number(carryForward) > 60) {
      addToast('error', 'Carry forward cap must be between 0 and 60 days.');
      return;
    }
    setHrConfig({
      probationMonths: Number(probation),
      minWageDaily: Number(minWage),
      sandwichRule: sandwich,
      carryForwardMax: Number(carryForward),
      lopCutoffDate: 25,
    });
    addToast('success', 'Global policy variables committed successfully! Payroll and Leaves calculators refreshed.');
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolidayName.trim()) { addToast('error', 'Holiday name is required.'); return; }
    if (!newHolidayDate) { addToast('error', 'Please select a date for the holiday.'); return; }
    const dup = holidays.find(h => h.date === newHolidayDate);
    if (dup) { addToast('error', `A holiday (${dup.name}) already exists on this date.`); return; }
    const newH = { id: `h_${Date.now()}`, name: newHolidayName.trim(), date: newHolidayDate, type: newHolidayType };
    const sorted = [...holidays, newH].sort((a, b) => a.date.localeCompare(b.date));
    setHolidays(sorted);
    setNewHolidayName(''); setNewHolidayDate('');
    addToast('success', `Holiday "${newH.name}" added to the company calendar.`);
  };

  const handleRemoveHoliday = (id: string, name: string) => {
    setHolidays(prev => prev.filter(h => h.id !== id));
    addToast('info', `Holiday "${name}" removed from company calendar.`);
  };

  const handleSaveNotifications = () => {
    addToast('success', 'Notification preferences saved. Scheduler updated.');
  };

  const tabs = [
    { id: 'policy', label: 'Policy Constants' },
    { id: 'masters', label: 'Masters Registers' },
    { id: 'holidays', label: 'Holiday Master' },
    { id: 'notifications', label: 'Notification Settings' },
  ];

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} />

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">
            System configuration console
          </h2>
          <p className="text-xxs text-slate-400 mt-0.5">
            Maintain global policy rules, statutory thresholds, holiday rosters, and notification settings.
          </p>
        </div>

        {/* Tab toggles */}
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg text-xxs font-semibold shadow-inner shrink-0 flex-wrap gap-0.5">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveConfigTab(t.id as any)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activeConfigTab === t.id ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* POLICY CONSTANTS TAB */}
      {activeConfigTab === 'policy' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-3 space-y-4">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <Settings size={16} className="text-brand-500 animate-spin" />
              <span>Modify HR Operations Constants</span>
            </h3>

            <form onSubmit={handleSaveConfigs} className="space-y-4 text-xxs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Default Probation (Months)</label>
                  <input
                    type="number" min={1} max={24}
                    value={probation}
                    onChange={e => setProbation(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Carry Forward Cap (Days / Year)</label>
                  <input
                    type="number" min={0} max={60}
                    value={carryForward}
                    onChange={e => setCarryForward(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Minimum Daily Wage Index (₹)</label>
                  <input
                    type="number" min={0}
                    value={minWage}
                    onChange={e => setMinWage(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none font-mono"
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center space-x-2.5 cursor-pointer pb-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={sandwich}
                      onChange={() => setSandwich(!sandwich)}
                      className="rounded border-slate-350 text-indigo-600 focus:ring-0"
                    />
                    <span className="text-slate-600 dark:text-slate-300">Enforce Sandwich Leave Penalties</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm w-fit transition-colors"
              >
                Commit Rule Setup Configurations
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MASTERS TAB */}
      {activeConfigTab === 'masters' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in text-xxs font-mono">
          {/* Department Master */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="font-semibold text-slate-850 dark:text-slate-200 flex items-center space-x-1.5 font-sans">
                <Building size={14} className="text-brand-500" />
                <span>Departments</span>
              </span>
              <button onClick={() => addToast('info', 'Department master editor coming in next release.')} className="text-[10px] text-brand-500 font-bold font-sans hover:underline">Add New</button>
            </div>
            {['Human Resources (HR)', 'Engineering (ENG)', 'Finance & Accounts (FIN)', 'Logistics Operations (OPS)', 'Information Technology (IT)'].map(d => (
              <div key={d} className="flex justify-between text-slate-500 border-b border-slate-100 dark:border-slate-850 pb-1.5 last:border-0 last:pb-0">
                <span>{d}</span>
                <span className="text-[10px] text-slate-400">ACTIVE</span>
              </div>
            ))}
          </div>

          {/* Shift Master */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="font-semibold text-slate-850 dark:text-slate-200 flex items-center space-x-1.5 font-sans">
                <Clock size={14} className="text-emerald-500" />
                <span>Shifts &amp; Rosters</span>
              </span>
              <button onClick={() => addToast('info', 'Shift roster editor coming in next release.')} className="text-[10px] text-brand-500 font-bold font-sans hover:underline">Add New</button>
            </div>
            {[
              { n: 'Morning Shift', t: '09:00 - 18:00' },
              { n: 'Afternoon Shift', t: '14:00 - 22:00' },
              { n: 'Night Shift', t: '22:00 - 06:00' },
            ].map(s => (
              <div key={s.n} className="flex justify-between text-slate-500 border-b border-slate-100 dark:border-slate-850 pb-1.5 last:border-0 last:pb-0">
                <span className="font-sans">{s.n}</span>
                <span className="text-[10px] text-slate-400 font-mono">{s.t}</span>
              </div>
            ))}
          </div>

          {/* Grades Master */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="font-semibold text-slate-850 dark:text-slate-200 flex items-center space-x-1.5 font-sans">
                <Layers size={14} className="text-amber-500" />
                <span>Grades Bands</span>
              </span>
              <button onClick={() => addToast('info', 'Grade band editor coming in next release.')} className="text-[10px] text-brand-500 font-bold font-sans hover:underline">Add New</button>
            </div>
            {[
              { g: 'Executive Band (E1 - E6)', d: 'Associates / Engineers' },
              { g: 'Managerial Band (M1 - M9)', d: 'Leads / Directors / VP' },
              { g: 'Board C-Suite (C1 - C3)', d: 'Chief Officers' },
            ].map(g => (
              <div key={g.g} className="flex flex-col text-slate-500 border-b border-slate-100 dark:border-slate-850 pb-1.5 last:border-0 last:pb-0">
                <span>{g.g}</span>
                <span className="text-[10px] text-slate-400 font-sans italic">{g.d}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HOLIDAY MASTER TAB */}
      {activeConfigTab === 'holidays' && (
        <div className="space-y-4 animate-fade-in">
          {/* Add new holiday form */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2 mb-4">
              <CalendarDays size={16} className="text-brand-500" />
              <span>Add Holiday to Company Calendar</span>
            </h3>
            <form onSubmit={handleAddHoliday} className="flex flex-wrap gap-3 text-xxs items-end">
              <div className="flex-1 min-w-[180px]">
                <label className="block text-slate-400 font-bold mb-1">Holiday Name *</label>
                <input
                  type="text"
                  value={newHolidayName}
                  onChange={e => setNewHolidayName(e.target.value)}
                  placeholder="e.g. Dussehra, Eid, Labour Day"
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1">Date *</label>
                <input
                  type="date"
                  value={newHolidayDate}
                  onChange={e => setNewHolidayDate(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1">Type</label>
                <select
                  value={newHolidayType}
                  onChange={e => setNewHolidayType(e.target.value as any)}
                  className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="National">National</option>
                  <option value="Festival">Festival</option>
                  <option value="Optional">Optional</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-lg font-semibold flex items-center gap-1.5"
              >
                <Plus size={12} /> Add Holiday
              </button>
            </form>
          </div>

          {/* Holiday list */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Company Holiday Calendar 2026</h3>
              <span className="text-xxs text-slate-400 font-mono">{holidays.length} holidays</span>
            </div>
            <table className="w-full text-left border-collapse text-xxs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 font-semibold text-slate-400 uppercase">
                  <th className="pb-2">#</th>
                  <th className="pb-2">Holiday Name</th>
                  <th className="pb-2">Date</th>
                  <th className="pb-2">Day</th>
                  <th className="pb-2">Type</th>
                  <th className="pb-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {holidays.map((h, i) => {
                  const d = new Date(h.date + 'T00:00:00');
                  const dayName = d.toLocaleDateString('en-IN', { weekday: 'short' });
                  const dateStr = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                  return (
                    <tr key={h.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                      <td className="py-2.5 text-slate-400 font-mono">{i + 1}</td>
                      <td className="py-2.5 font-semibold text-slate-700 dark:text-slate-200">{h.name}</td>
                      <td className="py-2.5 text-slate-500 font-mono">{dateStr}</td>
                      <td className="py-2.5 text-slate-400">{dayName}</td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono ${
                          h.type === 'National' ? 'bg-indigo-500/10 text-indigo-500' :
                          h.type === 'Festival' ? 'bg-amber-500/10 text-amber-500' :
                          'bg-slate-100 dark:bg-slate-800 text-slate-400'
                        }`}>
                          {h.type.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => handleRemoveHoliday(h.id, h.name)}
                          className="text-rose-500 hover:text-rose-600 transition-colors"
                          title="Remove holiday"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* NOTIFICATION SETTINGS TAB */}
      {activeConfigTab === 'notifications' && (
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-5 animate-fade-in">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
            <Bell size={16} className="text-brand-500" />
            <span>Employee Notification Preferences</span>
          </h3>
          <p className="text-xxs text-slate-400">
            Toggle which automated HR notifications are sent to employees via in-app alerts, email, and SMS channels.
          </p>

          <div className="space-y-3 text-xxs">
            {[
              { label: 'Birthday Greetings', desc: 'Auto-send birthday wishes on employee birthdate via email & in-app.', val: notifBirthday, set: setNotifBirthday },
              { label: 'Work Anniversary Celebrations', desc: 'Notify employees on their work anniversary dates with congratulation messages.', val: notifAnniversary, set: setNotifAnniversary },
              { label: 'Payslip Availability Alerts', desc: 'Notify employees when their monthly payslip is generated and available to download.', val: notifPayslip, set: setNotifPayslip },
              { label: 'Leave Approval / Rejection Alerts', desc: 'Send notification when leave requests are approved or rejected by manager.', val: notifLeaveApproval, set: setNotifLeaveApproval },
              { label: 'Helpdesk Ticket Updates', desc: 'Notify employees when their support ticket receives a reply or status change.', val: notifTicketUpdate, set: setNotifTicketUpdate },
              { label: 'New Joiner Announcements', desc: 'Broadcast company-wide announcements when new employees join the team.', val: notifNewJoiner, set: setNotifNewJoiner },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                <div className="space-y-0.5">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">{item.label}</p>
                  <p className="text-slate-400 text-[10px]">{item.desc}</p>
                </div>
                <button
                  onClick={() => item.set(!item.val)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none ${
                    item.val ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform mt-0.5 ${item.val ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleSaveNotifications}
            className="py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm w-fit transition-colors text-xxs"
          >
            Save Notification Preferences
          </button>
        </div>
      )}
    </div>
  );
};
