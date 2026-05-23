import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import { useLeaves } from '../context/LeaveContext';
import { usePayroll } from '../context/PayrollContext';
import { Employee, Payslip } from '../data/mockData';
import {
  Coins,
  FileCheck,
  TrendingUp,
  CreditCard,
  Download,
  AlertCircle,
  FileText,
  Lock,
  Printer,
  Sparkles,
  Calculator,
  Sliders
} from 'lucide-react';

export const PayrollEngine: React.FC = () => {
  const {
    selectedCompany,
    currentRole,
    currentUser
  } = useSession();

  const { employees, updateEmployee } = useEmployees();

  const { attendanceRecords } = useLeaves();

  const {
    payrollRuns,
    payslips,
    processPayroll,
    lockPayroll
  } = usePayroll();

  // Active workforce under company
  const companyEmployees = employees.filter(e => e.companyId === selectedCompany.id);
  const separatedEmployees = companyEmployees.filter(e => e.status === 'Separated');

  // States
  const [selectedMonth, setSelectedMonth] = useState('May 2026');
  const [activePayslip, setActivePayslip] = useState<Payslip | null>(null);
  const [bankPreset, setBankPreset] = useState<'icici' | 'hdfc' | 'sbi'>('hdfc');
  
  // F&F States
  const [fnfEmployeeId, setFnfEmployeeId] = useState('');
  const [fnfGratuity, setFnfGratuity] = useState(0);
  const [fnfLopDays, setFnfLopDays] = useState(0);
  const [fnfReimburse, setFnfReimburse] = useState(0);
  const [fnfCalculated, setFnfCalculated] = useState(false);
  const [fnfResult, setFnfResult] = useState<{ gross: number, deductions: number, net: number, gratuity: number } | null>(null);

  const getEmpName = (id: string) => {
    const e = employees.find(x => x.id === id);
    return e ? `${e.firstName} ${e.lastName}` : 'System';
  };

  const getEmpCode = (id: string) => {
    const e = employees.find(x => x.id === id);
    return e ? e.employeeCode : 'VGH001';
  };

  const getEmpDesigName = (id: string) => {
    const e = employees.find(x => x.id === id);
    const desId = e?.designationId || '';
    if (desId === 'desig_se') return 'Software Engineer';
    if (desId === 'desig_sse') return 'Senior Software Engineer';
    if (desId === 'desig_pm') return 'Product Manager';
    if (desId === 'desig_hod') return 'Head of Department';
    if (desId === 'desig_hr_dir') return 'HR Director';
    if (desId === 'desig_hr_lead') return 'Senior HR Associate';
    if (desId === 'desig_fin_analyst') return 'Finance Analyst';
    return 'Associate';
  };

  const handleProcessSalaries = () => {
    // Check if payroll already run for selectedMonth
    const exists = payrollRuns.find(r => r.month === selectedMonth && r.companyId === selectedCompany.id);
    if (exists) {
      alert(`Payroll for ${selectedMonth} has already been processed!`);
      return;
    }

    processPayroll(selectedMonth, `${currentUser.firstName} ${currentUser.lastName}`);
    alert(`Success! Generated payroll slips and calculated statutory tax values for all employees.`);
  };

  const handleLockSalaries = (runId: string) => {
    lockPayroll(runId);
    alert('Payroll run has been finalized and locked! Bank transfer instructions CSV has been dispatched.');
  };

  const handleDownloadBankFile = (runMonth: string) => {
    let headers = '';
    let rows = '';
    
    if (bankPreset === 'hdfc') {
      headers = 'Transaction Type,Beneficiary Account Number,Beneficiary Name,Amount,IFSC Code,Payment Narration\n';
      rows = companyEmployees.map(emp => {
        const slip = payslips.find(s => s.employeeId === emp.id && s.month === runMonth);
        const netVal = slip ? slip.netSalary : (emp.salary.ctc / 12) * 0.8;
        return `NEFT,${emp.bankAccount},${emp.firstName} ${emp.lastName},${Math.round(netVal)},${emp.ifsc},PAYROLL_${runMonth.replace(' ', '_').toUpperCase()}`;
      }).join('\n');
    } else if (bankPreset === 'icici') {
      headers = 'Payment Type,Bene Account No,Bene Name,Debit Account,IFSC Code,Amount INR,Remitter Remark\n';
      rows = companyEmployees.map(emp => {
        const slip = payslips.find(s => s.employeeId === emp.id && s.month === runMonth);
        const netVal = slip ? slip.netSalary : (emp.salary.ctc / 12) * 0.8;
        return `NEFT,${emp.bankAccount},${emp.firstName} ${emp.lastName},50100987654321,${emp.ifsc},${Math.round(netVal)},SALARY_${runMonth.replace(' ', '_').toUpperCase()}`;
      }).join('\n');
    } else {
      headers = 'SBI Debit Account,Beneficiary Account,Beneficiary Name,IFSC,Net Salary Payout,Corporate Code\n';
      rows = companyEmployees.map(emp => {
        const slip = payslips.find(s => s.employeeId === emp.id && s.month === runMonth);
        const netVal = slip ? slip.netSalary : (emp.salary.ctc / 12) * 0.8;
        return `31098765432,${emp.bankAccount},${emp.firstName} ${emp.lastName},${emp.ifsc},${Math.round(netVal)},${selectedCompany.code}_2026`;
      }).join('\n');
    }

    const csvContent = [
      headers.trim(),
      rows
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `Bank_Transfer_${bankPreset.toUpperCase()}_${selectedCompany.code}_${runMonth.replace(' ', '_')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Process Full & Final Exit calculations
  const handleFnfCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fnfEmployeeId) {
      alert('Please select a separated employee!');
      return;
    }

    const emp = employees.find(x => x.id === fnfEmployeeId);
    if (!emp) return;

    // Monthly gross
    const monthlyGross = emp.salary.basic + emp.salary.hra + emp.salary.specialAllowance + emp.salary.otherAllowances;
    
    // Gratuity calculation (15 days salary per year of service for 5+ years, here mock calculated)
    const yearsOfService = 5;
    const gratuityCalculated = yearsOfService >= 5 ? Math.round((emp.salary.basic * 15 / 26) * yearsOfService) : 0;
    
    // Deductions LOP
    const perDayVal = monthlyGross / 30;
    const lopVal = Math.round(Number(fnfLopDays) * perDayVal);

    // Statutory deductions
    const pfVal = Math.round(emp.salary.basic * 0.12);
    const esiVal = monthlyGross <= 21000 ? Math.round(monthlyGross * 0.0075) : 0;
    const ptVal = monthlyGross >= 15000 ? 200 : 0;

    // Progressive TDS calculation
    const annualGross = monthlyGross * 12;
    let annualTax = 0;
    if (annualGross > 1500000) {
      annualTax += (annualGross - 1500000) * 0.30 + 150000;
    } else if (annualGross > 1200000) {
      annualTax += (annualGross - 1200000) * 0.20 + 90000;
    } else if (annualGross > 900000) {
      annualTax += (annualGross - 900000) * 0.15 + 45000;
    } else if (annualGross > 600000) {
      annualTax += (annualGross - 600000) * 0.10 + 15000;
    } else if (annualGross > 300000) {
      annualTax += (annualGross - 300000) * 0.05;
    }
    const tdsVal = Math.round(annualTax / 12);
    
    const grossEarned = monthlyGross + gratuityCalculated + Number(fnfReimburse);
    const deductionsCombined = pfVal + esiVal + ptVal + tdsVal + lopVal;
    const finalPayout = grossEarned - deductionsCombined;

    setFnfResult({
      gross: grossEarned,
      deductions: deductionsCombined,
      net: finalPayout,
      gratuity: gratuityCalculated
    });
    setFnfCalculated(true);
    alert('Full & Final Settlement structures computed successfully!');
  };

  const handleToggleClearance = async (emp: Employee, dept: 'it' | 'finance' | 'hr') => {
    const currentClearance = emp.exitClearance || { itApproved: false, financeApproved: false, hrApproved: false };
    const updatedClearance = { ...currentClearance };
    if (dept === 'it') updatedClearance.itApproved = !updatedClearance.itApproved;
    if (dept === 'finance') updatedClearance.financeApproved = !updatedClearance.financeApproved;
    if (dept === 'hr') updatedClearance.hrApproved = !updatedClearance.hrApproved;
    
    const allCleared = updatedClearance.itApproved && updatedClearance.financeApproved && updatedClearance.hrApproved;
    if (allCleared) {
      updatedClearance.clearedAt = new Date().toISOString().split('T')[0];
    } else {
      delete updatedClearance.clearedAt;
    }

    try {
      await updateEmployee({
        ...emp,
        exitClearance: updatedClearance
      });
      alert(`Exit clearance for ${emp.firstName} ${emp.lastName} updated successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to update clearance.');
    }
  };

  // Filter components based on role
  const activeRun = payrollRuns.find(r => r.companyId === selectedCompany.id && r.month === selectedMonth);
  
  const currentEmployeePayslips = payslips.filter(s => s.employeeId === currentUser.id);
  const companyActivePayslips = payslips.filter(s => s.companyId === selectedCompany.id && s.month === selectedMonth);

  return (
    <div className="space-y-6">
      
      {/* HEADER TITLE */}
      <div>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">Payroll hub & F&F settlements</h2>
        <p className="text-xxs text-slate-400 mt-0.5">Process employee salaries, calculate statutory EPF/ESIC returns, handle final settlement exits.</p>
      </div>

      {currentRole === 'Employee' ? (
        // EMPLOYEE SELF SERVICE PAYSLIPS VIEWPORT
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-fade-in">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">My Historical Payslips Archive</h3>
          {currentEmployeePayslips.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <AlertCircle size={32} className="mx-auto text-indigo-500/60 mb-2" />
              <p className="text-xs">No payroll cycles have been completed yet for your account.</p>
              <p className="text-xxs text-slate-400 mt-0.5">Please ask your Payroll Admin to process salaries for May 2026.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentEmployeePayslips.map(slip => (
                <div key={slip.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between items-center hover:shadow-xs transition-shadow">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">{slip.month} Payout</span>
                    <span className="text-xxs text-slate-400 block font-mono">Net Paid: ₹{slip.netSalary.toLocaleString()}</span>
                  </div>
                  <button
                    onClick={() => setActivePayslip(slip)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xxs font-semibold shadow-xs flex items-center space-x-1"
                  >
                    <FileText size={12} />
                    <span>View Payslip</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        // ADMINISTRATIVE PAYROLL ENGINE ACTIONS
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Main processing and lock board */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
                <Coins size={16} className="text-brand-500" />
                <span>Salaries Processing Control Board</span>
              </h3>
              
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-2.5 py-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xxs text-slate-600 dark:text-slate-350 focus:outline-none"
              >
                <option value="May 2026">May 2026</option>
                <option value="June 2026">June 2026</option>
              </select>
            </div>

            {/* Status dashboard */}
            {activeRun ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xxs">
                <div className="space-y-1">
                  <span className="text-slate-400 block font-semibold uppercase">Gross Outflow Cost</span>
                  <span className="text-base font-bold font-mono text-slate-800 dark:text-slate-100">₹{activeRun.totalGross.toLocaleString()}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 block font-semibold uppercase">Statutory Deductions (EPF/PT)</span>
                  <span className="text-base font-bold font-mono text-slate-800 dark:text-slate-100">₹{activeRun.totalDeductions.toLocaleString()}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 block font-semibold uppercase">Net Salaries Disbursed</span>
                  <span className="text-base font-bold font-mono text-indigo-500">₹{activeRun.totalNet.toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
                <AlertCircle size={32} className="mx-auto text-slate-400" />
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">Salaries for {selectedMonth} have not been calculated yet.</span>
                  <span className="text-xxs text-slate-400 block">System will dynamically freeze biometric hours, adjust leave LOPs, and apply EPF slabs.</span>
                </div>
                <button
                  onClick={handleProcessSalaries}
                  className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded text-xs font-semibold shadow-sm"
                >
                  Process Salaries for {selectedMonth}
                </button>
              </div>
            )}

            {/* List processed employees */}
            {activeRun && (
              <div className="space-y-3.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Payout Summary & Print Sheets ({companyActivePayslips.length})</span>
                  
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border border-slate-250 dark:border-slate-700 text-[10px]">
                      <span className="px-1 text-slate-400 font-semibold font-mono">Preset:</span>
                      <select
                        value={bankPreset}
                        onChange={(e) => setBankPreset(e.target.value as any)}
                        className="bg-transparent text-slate-700 dark:text-slate-200 font-bold focus:outline-none pr-1 cursor-pointer"
                      >
                        <option value="hdfc">HDFC Corporate</option>
                        <option value="icici">ICICI i-Bizz</option>
                        <option value="sbi">SBI Corp</option>
                      </select>
                    </div>

                    <button
                      onClick={() => handleDownloadBankFile(selectedMonth)}
                      className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xxs font-semibold shadow-xs flex items-center space-x-1"
                    >
                      <Download size={11} />
                      <span>Export Bank File</span>
                    </button>
                    {activeRun.status !== 'Locked' ? (
                      <button
                        onClick={() => handleLockSalaries(activeRun.id)}
                        className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-xxs font-semibold shadow-xs flex items-center space-x-1"
                      >
                        <Lock size={11} />
                        <span>Lock & Finalize Payouts</span>
                      </button>
                    ) : (
                      <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-400 text-xxs font-bold rounded-lg border border-slate-200 dark:border-slate-750">
                        RUN CLOSED & LOCKED
                      </span>
                    )}
                  </div>
                </div>

                <table className="w-full text-left border-collapse text-xxs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-400 uppercase">
                      <th className="pb-2">Employee Name</th>
                      <th className="pb-2">Gross Earnings</th>
                      <th className="pb-2">Deductions</th>
                      <th className="pb-2">Net Salary Payout</th>
                      <th className="pb-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {companyActivePayslips.map(slip => {
                      const emp = employees.find(e => e.id === slip.employeeId);
                      const gross = slip.earnings.basic + slip.earnings.hra + slip.earnings.special + slip.earnings.bonus;
                      const ded = slip.deductions.pf + slip.deductions.esi + slip.deductions.pt + slip.deductions.tds + slip.deductions.leaveDeductions;
                      return (
                        <tr key={slip.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                          <td className="py-2.5 font-medium text-slate-700 dark:text-slate-200">{emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'}</td>
                          <td className="py-2.5 font-mono text-slate-500">₹{gross.toLocaleString()}</td>
                          <td className="py-2.5 font-mono text-slate-400">₹{ded.toLocaleString()}</td>
                          <td className="py-2.5 font-mono font-semibold text-slate-800 dark:text-slate-100">₹{slip.netSalary.toLocaleString()}</td>
                          <td className="py-2.5 text-right">
                            <button
                              onClick={() => setActivePayslip(slip)}
                              className="text-brand-500 hover:underline font-semibold"
                            >
                              Print / View Payslip
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* PANEL F&F EXIT SETTLEMENT CALCULATOR */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-1 space-y-4 h-fit">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <Calculator size={16} className="text-slate-400 font-bold" />
              <span>Full & Final exit settlement</span>
            </h3>            <form onSubmit={handleFnfCalculate} className="space-y-3.5 text-xxs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Select Resigned Employee</label>
                <select
                  required
                  value={fnfEmployeeId}
                  onChange={(e) => {
                    setFnfEmployeeId(e.target.value);
                    setFnfCalculated(false);
                  }}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500"
                >
                  <option value="">-- Select Employee --</option>
                  {separatedEmployees.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.firstName} {e.lastName} ({e.employeeCode})
                    </option>
                  ))}
                </select>
              </div>

              {fnfEmployeeId && (() => {
                const emp = employees.find(x => x.id === fnfEmployeeId);
                if (!emp) return null;
                const cl = emp.exitClearance || { itApproved: false, financeApproved: false, hrApproved: false };
                const isAllCleared = cl.itApproved && cl.financeApproved && cl.hrApproved;
                return (
                  <div className="p-3 rounded-lg bg-slate-100/50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-[10px] space-y-2">
                    <span className="font-semibold block text-slate-700 dark:text-slate-200">Exit Clearance Progress:</span>
                    <div className="grid grid-cols-3 gap-1 text-center text-[9px]">
                      <div className={`p-1.5 rounded border font-mono ${cl.itApproved ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-250 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-950/20 border-rose-250 text-rose-600 dark:text-rose-400'}`}>
                        <span>IT</span>
                        <span className="block font-bold">{cl.itApproved ? '✓ Cleared' : '⏳ Pending'}</span>
                      </div>
                      <div className={`p-1.5 rounded border font-mono ${cl.financeApproved ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-250 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-950/20 border-rose-250 text-rose-600 dark:text-rose-400'}`}>
                        <span>Finance</span>
                        <span className="block font-bold">{cl.financeApproved ? '✓ Cleared' : '⏳ Pending'}</span>
                      </div>
                      <div className={`p-1.5 rounded border font-mono ${cl.hrApproved ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-250 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-950/20 border-rose-250 text-rose-600 dark:text-rose-400'}`}>
                        <span>HR</span>
                        <span className="block font-bold">{cl.hrApproved ? '✓ Cleared' : '⏳ Pending'}</span>
                      </div>
                    </div>
                    {!isAllCleared && (
                      <p className="text-[9px] text-rose-500 font-semibold animate-pulse mt-1">
                        ⚠️ Settlement locked until all clearances are approved.
                      </p>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">LOP Days (Unpaid)</label>
                  <input
                    type="number"
                    value={fnfLopDays}
                    onChange={(e) => {
                      setFnfLopDays(Number(e.target.value));
                      setFnfCalculated(false);
                    }}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Reimbursements (₹)</label>
                  <input
                    type="number"
                    value={fnfReimburse}
                    onChange={(e) => {
                      setFnfReimburse(Number(e.target.value));
                      setFnfCalculated(false);
                    }}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={(() => {
                  if (!fnfEmployeeId) return true;
                  const emp = employees.find(x => x.id === fnfEmployeeId);
                  if (!emp) return true;
                  const cl = emp.exitClearance || { itApproved: false, financeApproved: false, hrApproved: false };
                  return !(cl.itApproved && cl.financeApproved && cl.hrApproved);
                })()}
                className={`w-full py-2 font-semibold rounded-lg shadow-sm text-white transition-all ${
                  (() => {
                    if (!fnfEmployeeId) return false;
                    const emp = employees.find(x => x.id === fnfEmployeeId);
                    if (!emp) return false;
                    const cl = emp.exitClearance || { itApproved: false, financeApproved: false, hrApproved: false };
                    return cl.itApproved && cl.financeApproved && cl.hrApproved;
                  })()
                    ? 'bg-indigo-600 hover:bg-indigo-750 cursor-pointer'
                    : 'bg-slate-350 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                Compute Settlement Payout
              </button>
            </form>

            {/* Calculations Result */}
            {fnfCalculated && fnfResult && (
              <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xxs font-mono space-y-2 animate-fade-in">
                <span className="font-semibold font-display text-slate-700 dark:text-slate-200 block mb-1">F&F Computation Output:</span>
                <div className="flex justify-between">
                  <span>Gross Payout (Incl Gratuity):</span>
                  <span>₹{fnfResult.gross.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Exit Deductions (LOP/PF):</span>
                  <span className="text-red-500">-₹{fnfResult.deductions.toLocaleString()}</span>
                </div>
                <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
                <div className="flex justify-between font-bold">
                  <span>Net F&F Settlement Payout:</span>
                  <span className="text-indigo-500">₹{fnfResult.net.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => alert('F&F Letter and Release Orders dispatched to ex-employee registry.')}
                  className="w-full mt-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-center font-bold font-sans transition-colors"
                >
                  Generate F&F Settlement Slip
                </button>
              </div>
            )}
          </div>

          {/* Departmental Exit Clearance Command Center (PDR Aligned) */}
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 col-span-1 lg:col-span-3 animate-fade-in">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <Sliders size={16} className="text-indigo-500" />
              <span>Departmental Exit Clearance Command Center</span>
            </h3>
            
            {separatedEmployees.length === 0 ? (
              <p className="text-xxs text-slate-400">No employees are currently marked as Separated under this tenant.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xxs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-400 uppercase">
                      <th className="pb-2">Employee Name</th>
                      <th className="pb-2">Code</th>
                      <th className="pb-2">Joining Date</th>
                      <th className="pb-2 text-center">IT Clearance</th>
                      <th className="pb-2 text-center">Finance Clearance</th>
                      <th className="pb-2 text-center">HR Clearance</th>
                      <th className="pb-2 text-right">Settlement Lock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {separatedEmployees.map(emp => {
                      const cl = emp.exitClearance || { itApproved: false, financeApproved: false, hrApproved: false };
                      const isAllCleared = cl.itApproved && cl.financeApproved && cl.hrApproved;
                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                          <td className="py-3 font-semibold text-slate-700 dark:text-slate-200">
                            {emp.firstName} {emp.lastName}
                          </td>
                          <td className="py-3 font-mono text-slate-500">{emp.employeeCode}</td>
                          <td className="py-3 font-mono text-slate-400">{emp.joiningDate}</td>
                          
                          {/* IT Clearance Toggle */}
                          <td className="py-3 text-center">
                            <button
                              onClick={() => handleToggleClearance(emp, 'it')}
                              className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-all ${
                                cl.itApproved
                                  ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-455 border border-emerald-250 dark:border-emerald-900/40'
                                  : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-455 border border-rose-250 dark:border-rose-900/40'
                              }`}
                            >
                              {cl.itApproved ? '✓ IT Cleared' : '⏳ IT Pending'}
                            </button>
                          </td>
                          
                          {/* Finance Clearance Toggle */}
                          <td className="py-3 text-center">
                            <button
                              onClick={() => handleToggleClearance(emp, 'finance')}
                              className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-all ${
                                cl.financeApproved
                                  ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-455 border border-emerald-250 dark:border-emerald-900/40'
                                  : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-455 border border-rose-250 dark:border-rose-900/40'
                              }`}
                            >
                              {cl.financeApproved ? '✓ Finance Cleared' : '⏳ Finance Pending'}
                            </button>
                          </td>
                          
                          {/* HR Clearance Toggle */}
                          <td className="py-3 text-center">
                            <button
                              onClick={() => handleToggleClearance(emp, 'hr')}
                              className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-all ${
                                cl.hrApproved
                                  ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-455 border border-emerald-250 dark:border-emerald-900/40'
                                  : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-455 border border-rose-250 dark:border-rose-900/40'
                              }`}
                            >
                              {cl.hrApproved ? '✓ HR Cleared' : '⏳ HR Pending'}
                            </button>
                          </td>
                          
                          <td className="py-3 text-right font-semibold">
                            <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                              isAllCleared
                                ? 'bg-emerald-500 text-white'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                            }`}>
                              {isAllCleared ? 'READY' : 'LOCKED'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CORE MODAL: CORPORATE PAYSLIP VIEW SHEET (Wow printable element!) */}
      {activePayslip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 md:p-8 relative space-y-6 text-xxs">
            
            {/* Payslip Header printable context */}
            <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="space-y-1">
                <span className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
                  <span>{selectedCompany.logo}</span>
                  <span>{selectedCompany.name}</span>
                </span>
                <p className="text-slate-400 leading-normal max-w-sm">{selectedCompany.legalEntities[0].address}</p>
              </div>
              <div className="text-right">
                <span className="text-base font-bold text-slate-800 dark:text-slate-200 block uppercase">SALARY PAYSLIP</span>
                <span className="text-slate-400 font-mono">FOR MONTH OF: {activePayslip.month}</span>
              </div>
            </div>

            {/* Employee metadata matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-mono">
              <div>
                <span className="text-slate-400 block">Employee Code</span>
                <span className="font-semibold text-slate-700 dark:text-slate-250">{getEmpCode(activePayslip.employeeId)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Employee Name</span>
                <span className="font-semibold text-slate-700 dark:text-slate-250">{getEmpName(activePayslip.employeeId)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Designation</span>
                <span className="font-semibold text-slate-700 dark:text-slate-250">{getEmpDesigName(activePayslip.employeeId)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Bank Account</span>
                <span className="font-semibold text-slate-700 dark:text-slate-250">XXXXXXXX9876</span>
              </div>
            </div>

            {/* Earnings & Deductions balance columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Earnings column */}
              <div className="space-y-2 border border-slate-100 dark:border-slate-800 rounded-lg p-3">
                <span className="font-bold text-slate-800 dark:text-slate-200 block border-b border-slate-100 dark:border-slate-800 pb-1 uppercase">Earnings Structures</span>
                <div className="space-y-2 font-mono">
                  <div className="flex justify-between">
                    <span>Basic Salary:</span>
                    <span>₹{activePayslip.earnings.basic.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>House Rent Allowance (HRA):</span>
                    <span>₹{activePayslip.earnings.hra.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Special Allowance:</span>
                    <span>₹{activePayslip.earnings.special.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-slate-100 dark:border-slate-800 pt-2 text-slate-700 dark:text-slate-350">
                    <span>Total Gross Earnings:</span>
                    <span>₹{(activePayslip.earnings.basic + activePayslip.earnings.hra + activePayslip.earnings.special).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Deductions column */}
              <div className="space-y-2 border border-slate-100 dark:border-slate-800 rounded-lg p-3">
                <span className="font-bold text-slate-800 dark:text-slate-200 block border-b border-slate-100 dark:border-slate-800 pb-1 uppercase">Deductions Slabs</span>
                <div className="space-y-2 font-mono">
                  <div className="flex justify-between">
                    <span>Provident Fund (EPF 12%):</span>
                    <span>₹{activePayslip.deductions.pf.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Employee Insurance (ESIC):</span>
                    <span>₹{activePayslip.deductions.esi.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Professional Tax (PT):</span>
                    <span>₹{activePayslip.deductions.pt.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Income Tax (TDS Slab):</span>
                    <span>₹{activePayslip.deductions.tds.toLocaleString()}</span>
                  </div>
                  {activePayslip.deductions.leaveDeductions > 0 && (
                    <div className="flex justify-between text-red-500 font-semibold">
                      <span>Unapproved Leave (LOP):</span>
                      <span>₹{activePayslip.deductions.leaveDeductions.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold border-t border-slate-100 dark:border-slate-800 pt-2 text-slate-700 dark:text-slate-350">
                    <span>Total Deductions:</span>
                    <span>
                      ₹{(
                        activePayslip.deductions.pf +
                        activePayslip.deductions.esi +
                        activePayslip.deductions.pt +
                        activePayslip.deductions.tds +
                        activePayslip.deductions.leaveDeductions
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom summary and Net Pay in words */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-4 font-mono">
              <div className="space-y-0.5">
                <span className="text-slate-400 block">Net Salary Disbursed (In Hand)</span>
                <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">₹{activePayslip.netSalary.toLocaleString()}</span>
              </div>
              <div className="text-left sm:text-right text-[10px] text-slate-400 leading-normal max-w-xs">
                * This is a computer generated payslip compliant with statutory regulations. EPF, ESIC, and Professional Taxes are remitted to Central Authority indexes.
              </div>
            </div>

            {/* Actions triggers */}
            <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm flex items-center space-x-1.5"
              >
                <Printer size={13} />
                <span>Print Document</span>
              </button>
              <button
                onClick={() => setActivePayslip(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 font-semibold rounded-lg transition-colors"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
