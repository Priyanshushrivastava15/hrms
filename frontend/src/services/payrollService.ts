import { PayrollRun, Payslip, Employee, AttendanceRecord } from '../data/mockData';
import { getServiceUrl } from './config';

const BASE_URL = getServiceUrl(import.meta.env.VITE_PAYROLL_SERVICE_URL, 'http://localhost:5003/api');
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

/**
 * Service to interact with the Payroll Microservice.
 */
export const payrollService = {
  async getPayrollRuns(): Promise<PayrollRun[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_payroll_runs');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/payroll-runs`);
    if (!res.ok) throw new Error('Failed to fetch payroll runs');
    return res.json();
  },

  async savePayrollRuns(runs: PayrollRun[]): Promise<void> {
    if (USE_MOCK) {
      localStorage.setItem('hrms_payroll_runs', JSON.stringify(runs));
    }
  },

  async getPayslips(): Promise<Payslip[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_payslips');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/payslips`);
    if (!res.ok) throw new Error('Failed to fetch payslips');
    return res.json();
  },

  async savePayslips(slips: Payslip[]): Promise<void> {
    if (USE_MOCK) {
      localStorage.setItem('hrms_payslips', JSON.stringify(slips));
    }
  },

  /**
   * Processes salaries and computes tax/deductions for active employees
   */
  async processPayroll(
    companyId: string,
    month: string,
    processedBy: string,
    allEmployees: Employee[],
    attendanceRecords: AttendanceRecord[]
  ): Promise<{ run: PayrollRun; slips: Payslip[] }> {
    if (USE_MOCK) {
      const companyEmployees = allEmployees.filter(e => e.companyId === companyId && e.status !== 'Separated');
      
      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;

      const runId = `pr_${Date.now()}`;
      const newPayslips: Payslip[] = [];

      companyEmployees.forEach(emp => {
        const basic = emp.salary.basic;
        const hra = emp.salary.hra;
        const special = emp.salary.specialAllowance;
        const other = emp.salary.otherAllowances;
        const gross = basic + hra + special + other;

        // Unapproved/Absent leave deductions (simulated LOP)
        const absents = attendanceRecords.filter(
          a => a.employeeId === emp.id && a.status === 'Absent' && a.date.includes('2026-05')
        ).length;
        const perDaySalary = gross / 30;
        const leaveDeductions = Math.round(absents * perDaySalary);

        const pf = Math.round(basic * 0.12);
        const esi = gross <= 21000 ? Math.round(gross * 0.0075) : 0;
        const pt = gross >= 15000 ? 200 : 0;
        
        // Progressive TDS Calculator (PDR Aligned)
        const annualGross = gross * 12;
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
        const tds = Math.round(annualTax / 12);

        const deductions = pf + esi + pt + tds + leaveDeductions;
        const netSalary = gross - deductions;

        totalGross += gross;
        totalDeductions += deductions;
        totalNet += netSalary;

        newPayslips.push({
          id: `slip_${emp.id}_${month.replace(' ', '_')}`,
          payrollRunId: runId,
          employeeId: emp.id,
          companyId,
          month,
          earnings: { basic, hra, special, bonus: 0 },
          deductions: { pf, esi, pt, tds, leaveDeductions },
          netSalary,
          status: 'Paid'
        });
      });

      const newRun: PayrollRun = {
        id: runId,
        companyId,
        month,
        status: 'Processed',
        totalGross,
        totalDeductions,
        totalNet,
        processedBy,
        processedAt: new Date().toISOString()
      };

      const currentRuns = await this.getPayrollRuns();
      await this.savePayrollRuns([newRun, ...currentRuns]);

      const currentSlips = await this.getPayslips();
      await this.savePayslips([...newPayslips, ...currentSlips]);

      return { run: newRun, slips: newPayslips };
    }
    const res = await fetch(`${BASE_URL}/payroll-runs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ companyId, month, processedBy }),
    });
    if (!res.ok) throw new Error('Failed to process payroll');
    return res.json();
  },

  /**
   * Locks payroll run state
   */
  async lockPayroll(runId: string): Promise<void> {
    if (USE_MOCK) {
      const runs = await this.getPayrollRuns();
      const updated = runs.map(r => r.id === runId ? { ...r, status: 'Locked' as const } : r);
      await this.savePayrollRuns(updated);
      return;
    }
    const res = await fetch(`${BASE_URL}/payroll-runs/${runId}/lock`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to lock payroll run');
  }
};
