import React, { useState, useCallback } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import { useAudits } from '../context/AuditContext';
import {
  ShieldCheck,
  Download,
  FileText,
  Terminal,
  FileDown,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';

// ─── Toast System ────────────────────────────────────────────────────────────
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

export const ComplianceLogs: React.FC = () => {
  const { selectedCompany } = useSession();
  const { employees } = useEmployees();
  const { auditLogs } = useAudits();
  const { toasts, addToast } = useToast();

  // Active workforce under company
  const companyEmployees = employees.filter(e => e.companyId === selectedCompany.id && e.status !== 'Separated');

  // States
  const [activeTab, setActiveTab] = useState<'epf' | 'esic' | 'pt' | 'audit'>('epf');

  // Helper — download CSV/text utility
  const triggerDownload = (content: string, filename: string, mime = 'text/plain') => {
    const link = document.createElement('a');
    link.setAttribute('href', `data:${mime};charset=utf-8,` + encodeURIComponent(content));
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper PF Wage calculations (Cap standard basic PF wages at 15000 if needed, or take full basic)
  const getPfWages = (basic: number) => Math.min(basic, 15000);
  const getEpfContri = (basic: number) => Math.round(getPfWages(basic) * 0.12);

  const handleDownloadECR = () => {
    const header = '#~#UAN#~#Member Name#~#Gross Wages#~#EPF Wages#~#EE Share#~#ER Share\n';
    const rows = companyEmployees.map(emp => {
      const uan = '1009876' + Math.floor(10000 + Math.random() * 90000);
      const gross = emp.salary.basic + emp.salary.hra + emp.salary.specialAllowance + emp.salary.otherAllowances;
      const pfWages = getPfWages(emp.salary.basic);
      const eeContri = getEpfContri(emp.salary.basic);
      const erContri = Math.round(pfWages * 0.0833) + Math.round(pfWages * 0.0367);
      return `#~#${uan}#~#${emp.firstName} ${emp.lastName}#~#${gross}#~#${pfWages}#~#${eeContri}#~#${erContri}`;
    }).join('\n');
    triggerDownload(header + rows, `EPF_ECR_Filing_${selectedCompany.code}_May2026.txt`);
    addToast('success', 'EPF ECR text file generated. Ready for Unified Portal upload.');
  };

  const handleDownloadESIC = () => {
    const headers = ['Member Name', 'IP Insurance Code', 'Gross Salary', 'ESIC Eligible', 'EE Share (0.75%)', 'ER Share (3.25%)'];
    const rows = companyEmployees.map(emp => {
      const gross = emp.salary.basic + emp.salary.hra + emp.salary.specialAllowance + emp.salary.otherAllowances;
      const isEligible = gross <= 21000;
      return [
        `${emp.firstName} ${emp.lastName}`,
        '31000123450001001',
        gross,
        isEligible ? 'YES' : 'EXEMPT',
        isEligible ? Math.round(gross * 0.0075) : 0,
        isEligible ? Math.round(gross * 0.0325) : 0
      ].join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    triggerDownload(csvContent, `ESIC_Return_${selectedCompany.code}_May2026.csv`, 'text/csv');
    addToast('success', 'ESIC Return CSV exported. Ready for ESIC portal submission.');
  };

  const handleDownloadPT = () => {
    const headers = ['Member Name', 'Working State', 'Gross Payout', 'Deduction Slab', 'PT Amount'];
    const rows = companyEmployees.map(emp => {
      const gross = emp.salary.basic + emp.salary.hra + emp.salary.specialAllowance + emp.salary.otherAllowances;
      const state = emp.location === 'Bengaluru' ? 'Karnataka' : emp.location === 'Mumbai' ? 'Maharashtra' : 'Delhi';
      const ptVal = gross >= 15000 ? 200 : 0;
      return [
        `${emp.firstName} ${emp.lastName}`,
        state,
        gross,
        gross >= 15000 ? 'Gross >= 15000' : 'Exempt',
        ptVal
      ].join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    triggerDownload(csvContent, `PT_Challan_${selectedCompany.code}_May2026.csv`, 'text/csv');
    addToast('success', 'PT Challan CSV generated. Submit to state treasury portal.');
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} />
      
      {/* HEADER TITLE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">Statutory compliance & audit logging</h2>
          <p className="text-xxs text-slate-400 mt-0.5">Generate EPF ECR files, ESIC insurance sheets, Professional Tax slab registers, and inspect activity logs.</p>
        </div>

        {/* Toggles subtabs */}
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg text-xxs font-semibold shadow-inner shrink-0">
          {[
            { id: 'epf', label: 'EPF ECR Filing' },
            { id: 'esic', label: 'ESIC Return' },
            { id: 'pt', label: 'Professional Tax' },
            { id: 'audit', label: 'Central Audit Trails' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activeTab === t.id
                  ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* VIEWPORT CONTROLS */}
      {activeTab === 'epf' && (
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-fade-in">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">EPF ECR (Electronic Challan cum Return) Register</h3>
              <p className="text-[10px] text-slate-400">May 2026 ECR mapping showing UAN and PF Wages capped at ₹15,000.</p>
            </div>
            <button
              onClick={handleDownloadECR}
              className="px-2.5 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded text-xxs font-semibold shadow-xs flex items-center space-x-1"
            >
              <Download size={11} />
              <span>Download ECR Text File</span>
            </button>
          </div>

          <table className="w-full text-left border-collapse text-xxs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 font-semibold text-slate-400 uppercase">
                <th className="pb-2">Member Name</th>
                <th className="pb-2">UAN number</th>
                <th className="pb-2">Gross wages</th>
                <th className="pb-2">EPF wages</th>
                <th className="pb-2">EE share (12%)</th>
                <th className="pb-2">Pension fund (8.33%)</th>
                <th className="pb-2 text-right">ER share (3.67%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-mono text-slate-600 dark:text-slate-350">
              {companyEmployees.map(emp => {
                const pfWage = getPfWages(emp.salary.basic);
                const gross = emp.salary.basic + emp.salary.hra + emp.salary.specialAllowance + emp.salary.otherAllowances;
                return (
                  <tr key={emp.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                    <td className="py-2.5 font-semibold text-slate-700 dark:text-slate-200 font-sans">{emp.firstName} {emp.lastName}</td>
                    <td className="py-2.5">100987654321</td>
                    <td className="py-2.5">₹{gross.toLocaleString()}</td>
                    <td className="py-2.5 text-indigo-500">₹{pfWage.toLocaleString()}</td>
                    <td className="py-2.5">₹{getEpfContri(emp.salary.basic).toLocaleString()}</td>
                    <td className="py-2.5">₹{Math.round(pfWage * 0.0833).toLocaleString()}</td>
                    <td className="py-2.5 text-right">₹{Math.round(pfWage * 0.0367).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'esic' && (
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-fade-in">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">ESIC Insurance Return Filings</h3>
              <p className="text-[10px] text-slate-400">Monthly Contribution Register. Threshold Capping: Gross salary &le; ₹21,000.</p>
            </div>
            <button
              onClick={handleDownloadESIC}
              className="px-2.5 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded text-xxs font-semibold shadow-xs flex items-center space-x-1"
            >
              <FileDown size={11} />
              <span>Download ESIC Returns CSV</span>
            </button>
          </div>

          <table className="w-full text-left border-collapse text-xxs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 font-semibold text-slate-400 uppercase">
                <th className="pb-2">Member Name</th>
                <th className="pb-2">IP Insurance Code</th>
                <th className="pb-2">Gross salary</th>
                <th className="pb-2 text-center">ESIC Eligibility</th>
                <th className="pb-2">EE Share (0.75%)</th>
                <th className="pb-2 text-right">ER Share (3.25%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-mono text-slate-600 dark:text-slate-350">
              {companyEmployees.map(emp => {
                const gross = emp.salary.basic + emp.salary.hra + emp.salary.specialAllowance + emp.salary.otherAllowances;
                const isEligible = gross <= 21000;
                return (
                  <tr key={emp.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                    <td className="py-2.5 font-semibold text-slate-700 dark:text-slate-200 font-sans">{emp.firstName} {emp.lastName}</td>
                    <td className="py-2.5">31000123450001001</td>
                    <td className="py-2.5">₹{gross.toLocaleString()}</td>
                    <td className="py-2.5 text-center font-sans">
                      <span className={`px-2 py-0.2 rounded font-bold font-mono text-[9px] ${
                        isEligible ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}>
                        {isEligible ? 'YES' : 'EXEMPT'}
                      </span>
                    </td>
                    <td className="py-2.5">₹{isEligible ? Math.round(gross * 0.0075) : 0}</td>
                    <td className="py-2.5 text-right">₹{isEligible ? Math.round(gross * 0.0325) : 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'pt' && (
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-fade-in">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Professional Tax (PT) Slabs Register</h3>
              <p className="text-[10px] text-slate-400">State-wise PT deductions slabs based on monthly gross payouts.</p>
            </div>
            <button
              onClick={handleDownloadPT}
              className="px-2.5 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded text-xxs font-semibold shadow-xs flex items-center space-x-1"
            >
              <Download size={11} />
              <span>Download PT Challan CSV</span>
            </button>
          </div>

          <table className="w-full text-left border-collapse text-xxs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 font-semibold text-slate-400 uppercase">
                <th className="pb-2">Member Name</th>
                <th className="pb-2">Working State</th>
                <th className="pb-2">Gross Payout</th>
                <th className="pb-2">Deduction Slab</th>
                <th className="pb-2 text-right">PT Deduction Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-mono text-slate-600 dark:text-slate-350">
              {companyEmployees.map(emp => {
                const gross = emp.salary.basic + emp.salary.hra + emp.salary.specialAllowance + emp.salary.otherAllowances;
                const state = emp.location === 'Bengaluru' ? 'Karnataka' : emp.location === 'Mumbai' ? 'Maharashtra' : 'Delhi';
                const ptVal = gross >= 15000 ? 200 : 0;
                return (
                  <tr key={emp.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                    <td className="py-2.5 font-semibold text-slate-700 dark:text-slate-200 font-sans">{emp.firstName} {emp.lastName}</td>
                    <td className="py-2.5 font-sans">{state}</td>
                    <td className="py-2.5">₹{gross.toLocaleString()}</td>
                    <td className="py-2.5 font-sans">{gross >= 15000 ? 'Gross >= ₹15,000 Slabs' : 'Gross < ₹15,000 Exempt'}</td>
                    <td className="py-2.5 text-right text-indigo-500 font-bold">₹{ptVal}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-fade-in">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-2">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <Terminal size={16} className="text-slate-400" />
              <span>Global Auditing Trail Logs Database</span>
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 font-bold font-mono">ENCRYPTED TRAILS</span>
          </div>

          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {auditLogs.map(log => (
              <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-lg text-xxs flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-indigo-500 font-bold uppercase tracking-wider">{log.module}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 font-sans leading-relaxed">{log.action}</p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-slate-400 block italic">User: {log.employeeName} ({log.employeeRole})</span>
                  <span className="text-[10px] text-slate-400 block font-mono mt-0.5">IP Node: {log.ipAddress}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
