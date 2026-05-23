import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import { useLeaves } from '../context/LeaveContext';
import { useHelpdesk } from '../context/HelpdeskContext';
import { useAssets } from '../context/AssetContext';
import { usePayroll } from '../context/PayrollContext';
import {
  Users,
  Clock,
  Calendar,
  AlertCircle,
  TrendingUp,
  CreditCard,
  CheckCircle,
  FileCheck,
  Zap,
  ArrowRight,
  Shield,
  PartyPopper,
  Download,
  Sliders,
  FileSpreadsheet,
  RefreshCw,
  Send,
  Check
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

export const AnalyticsDashboard: React.FC = () => {
  const { selectedCompany, currentRole, currentUser } = useSession();
  const { employees } = useEmployees();
  const {
    leaveRequests,
    leaveBalances,
    attendanceRecords,
    clockInOut,
    approveLeaveRequest,
    rejectLeaveRequest,
    approveRegularization,
    rejectRegularization
  } = useLeaves();
  const { tickets } = useHelpdesk();
  const { assets } = useAssets();
  const { payrollRuns } = usePayroll();

  const [clockInLoading, setClockInLoading] = useState(false);
  const [commentText, setCommentText] = useState<{ [key: string]: string }>({});
  const [activeTab, setActiveTab] = useState<'hr' | 'payroll'>('hr');

  // Scheduled reports states (PDR section 4.11)
  const [reportType, setReportType] = useState('Workforce Roster');
  const [frequency, setFrequency] = useState('Weekly');
  const [reportEmail, setReportEmail] = useState(currentUser.email || 'admin@vortex.com');
  const [scheduledReports, setScheduledReports] = useState<Array<{ id: string, type: string, freq: string, email: string, active: boolean }>>([
    { id: 'rep_1', type: 'Workforce Roster', freq: 'Weekly', email: currentUser.email || 'admin@vortex.com', active: true }
  ]);

  // 1. DYNAMIC CALCULATIONS & METRICS
  const activeCompanyId = selectedCompany.id;
  const companyEmployees = employees.filter(e => e.companyId === activeCompanyId);
  const totalEmployees = companyEmployees.length;
  
  // Onboarding count
  const onboardingCount = companyEmployees.filter(e => e.status === 'Onboarding').length;
  
  // Open tickets
  const companyTickets = tickets.filter(t => t.companyId === activeCompanyId);
  const openTickets = companyTickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length;
  
  // Today's attendance snapshot
  const todayStr = '2026-05-22';
  const todayAttendance = attendanceRecords.filter(a => a.companyId === activeCompanyId && a.date === todayStr);
  const presentCount = todayAttendance.filter(a => a.status === 'Present' || a.status === 'WFH' || a.status === 'Outdoor Duty').length;
  const lateCount = todayAttendance.filter(a => a.status === 'Late').length;
  const absentCount = todayEmployees() - presentCount - lateCount;

  function todayEmployees() {
    return companyEmployees.filter(e => e.status === 'Active' || e.status === 'Probation').length;
  }

  // Attrition Rate calculation (PDR section 20.15)
  const separatedCount = companyEmployees.filter(e => e.status === 'Separated').length;
  const attritionRate = separatedCount > 0 
    ? ((separatedCount / (totalEmployees + separatedCount)) * 100).toFixed(1)
    : '4.8'; // Default realistic corporate attrition baseline, updates instantly upon recording exit

  // Live Payroll Metrics (PDR section 20.15)
  const activePayableEmployees = companyEmployees.filter(e => e.status === 'Active' || e.status === 'Probation');
  
  const totalGrossCost = activePayableEmployees.reduce((sum, emp) => {
    const basic = emp.salary?.basic || 0;
    const hra = emp.salary?.hra || 0;
    const special = emp.salary?.specialAllowance || 0;
    const other = emp.salary?.otherAllowances || 0;
    return sum + (basic + hra + special + other);
  }, 0);

  const totalDeductionsCost = activePayableEmployees.reduce((sum, emp) => {
    const basic = emp.salary?.basic || 0;
    const gross = (basic + (emp.salary?.hra || 0) + (emp.salary?.specialAllowance || 0) + (emp.salary?.otherAllowances || 0));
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
    
    return sum + (pf + esi + pt + tds);
  }, 0);

  const totalNetCost = totalGrossCost - totalDeductionsCost;

  // Active Pending Approvals for HOD/Manager (MSS)
  const myPendingLeaves = leaveRequests.filter(r => r.companyId === activeCompanyId && r.status === 'Pending' && r.approverId === currentUser.id);
  const myPendingRegularizations = attendanceRecords.filter(r => r.companyId === activeCompanyId && r.regularizationRequested && r.regularizationStatus === 'Pending');

  // Employee Checkin Status
  const empTodayRecord = attendanceRecords.find(a => a.employeeId === currentUser.id && a.date === todayStr);
  const isClockedIn = !!empTodayRecord?.clockIn;
  const isClockedOut = !!empTodayRecord?.clockOut;

  // Leave balances for current user (ESS)
  const myBalance = leaveBalances.find(b => b.employeeId === currentUser.id) || { CL: 0, SL: 0, EL: 0 };

  // Charts data formatters
  const departmentChartData = () => {
    const deptsMap: { [key: string]: number } = {};
    companyEmployees.forEach(e => {
      // Find department name
      let deptName = 'Engineering';
      if (e.departmentId === 'dept_hr') deptName = 'HR';
      else if (e.departmentId === 'dept_finance') deptName = 'Finance';
      else if (e.departmentId === 'dept_ops') deptName = 'Logistics';
      else if (e.departmentId === 'dept_it') deptName = 'IT';
      deptsMap[deptName] = (deptsMap[deptName] || 0) + 1;
    });

    return Object.keys(deptsMap).map(k => ({ name: k, value: deptsMap[k] }));
  };

  const departmentCostChartData = () => {
    const deptsCostMap: { [key: string]: number } = {};
    activePayableEmployees.forEach(e => {
      let deptName = 'Engineering';
      if (e.departmentId === 'dept_hr') deptName = 'HR';
      else if (e.departmentId === 'dept_finance') deptName = 'Finance';
      else if (e.departmentId === 'dept_ops') deptName = 'Logistics';
      else if (e.departmentId === 'dept_it') deptName = 'IT';
      
      const basic = e.salary?.basic || 0;
      const gross = basic + (e.salary?.hra || 0) + (e.salary?.specialAllowance || 0) + (e.salary?.otherAllowances || 0);
      deptsCostMap[deptName] = (deptsCostMap[deptName] || 0) + gross;
    });

    return Object.keys(deptsCostMap).map(k => ({ name: k, value: deptsCostMap[k] }));
  };

  const attendanceChartData = [
    { name: 'Present', count: presentCount - lateCount },
    { name: 'Late', count: lateCount },
    { name: 'WFH/Outdoor', count: todayAttendance.filter(a => a.status === 'WFH' || a.status === 'Outdoor Duty').length },
    { name: 'Absent', count: absentCount >= 0 ? absentCount : 0 },
  ];

  const salaryTrendData = [
    { month: 'Jan', salary: 1420000 },
    { month: 'Feb', salary: 1450000 },
    { month: 'Mar', salary: 1510000 },
    { month: 'Apr', salary: 1530000 },
    { month: 'May', salary: totalGrossCost > 0 ? totalGrossCost : 1590000 },
  ];

  const pieColors = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'];

  // Handle clock in / out action with micro-loading feedback
  const handleClock = (type: 'in' | 'out') => {
    setClockInLoading(true);
    setTimeout(() => {
      clockInOut(type);
      setClockInLoading(false);
    }, 600);
  };

  // CSV Report Exporter (PDR Section 4.11)
  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = '';

    if (activeTab === 'hr') {
      filename = `${selectedCompany.code}_HR_Operations_Report.csv`;
      headers = ['Metric Name', 'Value', 'Context'];
      rows = [
        ['Company Name', selectedCompany.name, 'Active Tenant'],
        ['Total Headcount', String(totalEmployees), 'All Employees'],
        ['Onboarding Queue', String(onboardingCount), 'Pre-joining Checklist'],
        ['Today\'s Presence Ratio', `${presentCount}/${todayEmployees()}`, 'Biometric Clocks'],
        ['Open Tickets', String(openTickets), 'Helpdesk SLA'],
        ['Workforce Attrition Rate', `${attritionRate}%`, 'Exits Tracker']
      ];
    } else {
      filename = `${selectedCompany.code}_Payroll_Finance_Report.csv`;
      headers = ['Category', 'Amount (INR)', 'Notes'];
      rows = [
        ['Company Name', selectedCompany.name, 'Active Tenant'],
        ['Payroll Month', 'May 2026', 'Calculations Cycle'],
        ['Total Gross Salary Cost', `Rs. ${totalGrossCost.toLocaleString()}`, 'Monthly Corporate Expense'],
        ['Total Statutory Deductions', `Rs. ${totalDeductionsCost.toLocaleString()}`, 'PF, ESI, PT, TDS Outflow'],
        ['Net Disbursement Pay', `Rs. ${totalNetCost.toLocaleString()}`, 'Direct Bank Transfer Cost'],
        ['Active Payable Employees', String(activePayableEmployees.length), 'Active Roster']
      ];
    }

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleAddScheduleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportEmail) {
      alert('Please input a valid recipient email address!');
      return;
    }
    const newReport = {
      id: `rep_${Date.now()}`,
      type: reportType,
      freq: frequency,
      email: reportEmail,
      active: true
    };
    setScheduledReports(prev => [newReport, ...prev]);
    setReportEmail('');
    alert(`Automation scheduled! Dynamic ${reportType} report will be dispatched to ${reportEmail} on a ${frequency} cycle.`);
  };

  const toggleReportStatus = (id: string) => {
    setScheduledReports(prev => prev.map(rep => rep.id === id ? { ...rep, active: !rep.active } : rep));
  };

  return (
    <div className="space-y-6">
      
      {/* 2. DYNAMIC WELCOME BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-8 text-white shadow-lg animate-fade-in">
        <div className="absolute right-0 top-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl" />
        
        <div className="relative z-10 space-y-2">
          <div className="flex items-center space-x-2">
            <span className="bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xxs font-mono font-bold px-2 py-0.5 rounded-full tracking-wider uppercase">
              {currentRole} Role Active
            </span>
            <span className="text-xxs text-slate-400">•</span>
            <span className="text-xxs text-slate-400 font-mono">Platform Sandbox V1.0</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
            Welcome back, {currentUser.firstName}!
          </h1>
          <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
            Managing <strong className="text-white">{selectedCompany.name}</strong>. Central HR dashboards, automated payroll, real-time leaves checklists, and compliance returns parameters are operating smoothly.
          </p>
        </div>
      </div>

      {/* 3. DYNAMIC METRICS BOARD (Switches based on admin vs employee roles) */}
      {currentRole === 'Employee' ? (
        // EMPLOYEE SELF SERVICE QUICK SUMMARY
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Biometric Check-In Module */}
          <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Biometric Simulation Clock</h3>
                <p className="text-xxs text-slate-400 mt-0.5">May 22, 2026</p>
              </div>
              <span className={`w-2.5 h-2.5 rounded-full ${isClockedIn && !isClockedOut ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
            </div>
            
            <div className="my-4 flex items-center justify-center space-x-4">
              <div className="text-center">
                <span className="text-xxs text-slate-400 font-mono uppercase block">Clock In</span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 font-mono">{empTodayRecord?.clockIn || '--:--'}</span>
              </div>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
              <div className="text-center">
                <span className="text-xxs text-slate-400 font-mono uppercase block">Clock Out</span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 font-mono">{empTodayRecord?.clockOut || '--:--'}</span>
              </div>
            </div>

            <button
              onClick={() => handleClock(!isClockedIn ? 'in' : 'out')}
              disabled={clockInLoading || isClockedOut}
              className={`w-full py-2.5 rounded-lg text-xs font-semibold text-white shadow-sm flex items-center justify-center space-x-2 transition-all ${
                isClockedOut
                  ? 'bg-slate-300 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  : !isClockedIn
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              <Clock size={14} />
              <span>{clockInLoading ? 'Syncing...' : isClockedOut ? 'Shift Completed' : !isClockedIn ? 'Punch Clock In' : 'Punch Clock Out'}</span>
            </button>
          </div>

          {/* Leave Balances */}
          <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-4">Leave Balances (Days Available)</h3>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 p-3 rounded-lg text-center">
                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium block">CL</span>
                <span className="text-2xl font-bold font-mono text-indigo-700 dark:text-indigo-300">{myBalance.CL}</span>
                <span className="text-xxs text-slate-400 block mt-1">Casual</span>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 p-3 rounded-lg text-center">
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium block">SL</span>
                <span className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-300">{myBalance.SL}</span>
                <span className="text-xxs text-slate-400 block mt-1">Sick</span>
              </div>
              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 p-3 rounded-lg text-center">
                <span className="text-xs text-amber-600 dark:text-amber-400 font-medium block">EL</span>
                <span className="text-2xl font-bold font-mono text-amber-700 dark:text-amber-300">{myBalance.EL}</span>
                <span className="text-xxs text-slate-400 block mt-1">Earned</span>
              </div>
            </div>
          </div>

          {/* Work Roster details */}
          <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">Today's Assigned Shift</h3>
              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">General Shift (Morning)</span>
                  <span className="text-xxs text-slate-400 font-mono">09:00 AM - 06:00 PM</span>
                </div>
                <span className="text-xxs px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 text-slate-500 rounded-full font-semibold font-mono">WEEKLY OFF: SUN</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xxs text-slate-400 mt-2">
              <span>Location: {currentUser.location} HQ</span>
              <span>Reporting Manager: Rajesh Kumar (HOD)</span>
            </div>
          </div>
        </div>
      ) : (
        // ADMINISTRATIVE / MANAGEMENT KPI DASHBOARDS (Segmented HR and Payroll Views)
        <div className="space-y-6">
          
          {/* Tab Selector & Data Export */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl text-xxs font-semibold shadow-inner">
              <button
                onClick={() => setActiveTab('hr')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center space-x-1.5 ${
                  activeTab === 'hr'
                    ? 'bg-white dark:bg-slate-855 text-slate-900 dark:text-slate-100 shadow-md font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
                }`}
              >
                <Users size={12} />
                <span>HR Operations Dashboard</span>
              </button>
              <button
                onClick={() => setActiveTab('payroll')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center space-x-1.5 ${
                  activeTab === 'payroll'
                    ? 'bg-white dark:bg-slate-855 text-slate-900 dark:text-slate-100 shadow-md font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
                }`}
              >
                <CreditCard size={12} />
                <span>Payroll & Finance Dashboard</span>
              </button>
            </div>

            <button
              onClick={handleExportCSV}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-xxs text-slate-700 dark:text-slate-350 font-semibold shadow-sm transition-all"
            >
              <FileSpreadsheet size={13} className="text-emerald-500" />
              <span>Export {activeTab === 'hr' ? 'HR' : 'Payroll'} Report</span>
              <Download size={11} className="text-slate-400 font-bold" />
            </button>
          </div>

          {/* Dashboards Cards Matrix */}
          {activeTab === 'hr' ? (
            /* HR OPERATIONS DASHBOARD CARDS */
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 animate-fade-in">
              {/* Card 1: Total workforce */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg">
                  <Users size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">Headcount</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">{totalEmployees}</span>
                  <span className="text-xxs text-slate-400 block mt-0.5">{onboardingCount} in onboarding</span>
                </div>
              </div>

              {/* Card 2: Today's Presence Ratio */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <Clock size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">Today's Presence</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">{presentCount}</span>
                  <span className="text-xxs text-slate-400 block mt-0.5">out of {todayEmployees()} active</span>
                </div>
              </div>

              {/* Card 3: New Joiners */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Calendar size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">New Joiners</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">{onboardingCount}</span>
                  <span className="text-xxs text-slate-400 block mt-0.5">joined this month</span>
                </div>
              </div>

              {/* Card 4: Attrition Rate */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-lg">
                  <TrendingUp size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">Attrition Rate</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">{attritionRate}%</span>
                  <span className="text-xxs text-slate-400 block mt-0.5">12-month trailing avg</span>
                </div>
              </div>

              {/* Card 5: Open Tickets */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg">
                  <AlertCircle size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">Open Tickets</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">{openTickets}</span>
                  <span className="text-xxs text-slate-400 block mt-0.5">IT/HR requests pending</span>
                </div>
              </div>
            </div>
          ) : (
            /* PAYROLL & FINANCE DASHBOARD CARDS */
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 animate-fade-in">
              {/* Card 1: Payroll status */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg">
                  <FileCheck size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">Payroll Status</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">
                    {payrollRuns.length > 0 ? 'Processed' : 'Draft'}
                  </span>
                  <span className="text-xxs text-slate-400 block mt-0.5">May 2026 Cycle</span>
                </div>
              </div>

              {/* Card 2: Total Gross Salary Cost */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <CreditCard size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">Total Gross Salary</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">₹{(totalGrossCost / 100000).toFixed(2)}L</span>
                  <span className="text-xxs text-slate-400 block mt-0.5">Total payable salary cost</span>
                </div>
              </div>

              {/* Card 3: Total Statutory Deductions */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-lg">
                  <TrendingUp size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">Total Deductions</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">₹{(totalDeductionsCost / 100000).toFixed(2)}L</span>
                  <span className="text-xxs text-slate-400 block mt-0.5">PF, ESI, TDS, PT liabilities</span>
                </div>
              </div>

              {/* Card 4: Net Pay Cost */}
              <div className="glass-panel rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center space-x-4 glass-card-hover">
                <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Zap size={22} />
                </div>
                <div>
                  <span className="text-xxs font-semibold text-slate-400 uppercase tracking-wider block">Net Pay Outflow</span>
                  <span className="text-2xl font-bold font-mono text-slate-850 dark:text-slate-100">₹{(totalNetCost / 100000).toFixed(2)}L</span>
                  <span className="text-xxs text-slate-400 block mt-0.5">Direct bank transfer payout</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. REAL-TIME APPROVAL QUEUE / INBOX (MSS - Showing Manager Approvals) */}
      {(currentRole === 'Super Admin' || currentRole === 'HR Admin' || currentRole === 'HOD' || currentRole === 'Reporting Manager') && (
        <div className="grid grid-cols-1 gap-6">
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <FileCheck className="text-brand-500" size={18} />
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Manager Action Center & SLA Approval Workflows</h3>
              </div>
              <span className="text-xxs px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-500 font-bold font-mono">
                {myPendingLeaves.length + myPendingRegularizations.length} PENDING ITEMS
              </span>
            </div>
            
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myPendingLeaves.length === 0 && myPendingRegularizations.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <CheckCircle size={36} className="mx-auto text-emerald-500 mb-2 opacity-80" />
                  <p className="text-xs">Congratulations! You have completed all pending SLA workflows.</p>
                  <p className="text-xxs text-slate-400 mt-1">No action required at this moment.</p>
                </div>
              ) : (
                <>
                  {/* PENDING LEAVES */}
                  {myPendingLeaves.map(req => (
                    <div key={req.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{req.employeeName}</span>
                          <span className="text-xxs bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 font-bold px-2 py-0.5 rounded-full uppercase">
                            LEAVE: {req.leaveType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Applied: {req.appliedDate} • Duration: <strong>{req.startDate}</strong> to <strong>{req.endDate}</strong> ({req.days} days)
                        </p>
                        <p className="text-xxs text-slate-400 italic">"Reason: {req.reason}"</p>
                      </div>

                      {/* Approval Buttons */}
                      <div className="flex items-center space-x-2 shrink-0">
                        <input
                          type="text"
                          placeholder="Approver Comments..."
                          value={commentText[req.id] || ''}
                          onChange={(e) => setCommentText(prev => ({ ...prev, [req.id]: e.target.value }))}
                          className="px-2.5 py-1.5 text-xxs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-500 w-36 sm:w-44"
                        />
                        <button
                          onClick={() => approveLeaveRequest(req.id, currentUser.id, commentText[req.id] || 'Approved by Manager')}
                          className="px-3 py-1.5 text-xxs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => rejectLeaveRequest(req.id, currentUser.id, commentText[req.id] || 'Rejected')}
                          className="px-3 py-1.5 text-xxs bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* PENDING ATTENDANCE REGULARIZATIONS */}
                  {myPendingRegularizations.map(rec => {
                    const emp = employees.find(e => e.id === rec.employeeId);
                    return (
                      <div key={rec.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                              {emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown Employee'}
                            </span>
                            <span className="text-xxs bg-amber-500/10 text-amber-600 border border-amber-500/20 font-bold px-2 py-0.5 rounded-full uppercase">
                              Regularization
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            Missed punch date: <strong>{rec.date}</strong> • Logged Late status: {rec.clockIn || '--:--'} to {rec.clockOut || '--:--'}
                          </p>
                          <p className="text-xxs text-slate-400 italic">"Reason: {rec.regularizationReason}"</p>
                        </div>

                        {/* Approval buttons */}
                        <div className="flex items-center space-x-2 shrink-0">
                          <button
                            onClick={() => approveRegularization(rec.id)}
                            className="px-3 py-1.5 text-xxs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition-colors"
                          >
                            Approve Regularization
                          </button>
                          <button
                            onClick={() => rejectRegularization(rec.id)}
                            className="px-3 py-1.5 text-xxs bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. VISUAL ENTERPRISE CHARTS & ANALYTICS BOARDS */}
      {currentRole !== 'Employee' && (
        <div className="animate-fade-in">
          {activeTab === 'hr' ? (
            /* HR OPERATIONS CHARTS */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Department Distribution Pie */}
              <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-1 flex flex-col justify-between">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">Workforce Distribution by Department</h3>
                <div className="h-60 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={departmentChartData()}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {departmentChartData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} Employee(s)`]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xxs font-mono mt-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                  {departmentChartData().map((d, index) => (
                    <div key={d.name} className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: pieColors[index % pieColors.length] }} />
                      <span className="text-slate-500 dark:text-slate-400 capitalize text-ellipsis overflow-hidden">{d.name} ({d.value})</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attendance Snapshot Bar Chart */}
              <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-2">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">Today's Attendance Status Snapshot</h3>
                <p className="text-xxs text-slate-400 mb-4">Biometric scan status count breakdown for {todayStr}</p>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendanceChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip formatter={(val: any) => [`${val} Employee(s)`, 'Attendance']} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {attendanceChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ) : (
            /* PAYROLL & FINANCE CHARTS */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Department Costs Bar Chart */}
              <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-1 flex flex-col justify-between">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">Gross Salary Outflow by Department</h3>
                <div className="h-60 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departmentCostChartData()}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} tickFormatter={(val: number) => `₹${(val/1000).toFixed(0)}k`} />
                      <Tooltip formatter={(val: any) => [`₹${val.toLocaleString()}`, 'Gross Outflow']} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {departmentCostChartData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xxs font-mono mt-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                  {departmentCostChartData().map((d, index) => (
                    <div key={d.name} className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: pieColors[index % pieColors.length] }} />
                      <span className="text-slate-500 dark:text-slate-400 capitalize text-ellipsis overflow-hidden">{d.name} (₹{(d.value/1000).toFixed(0)}k)</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gross Salary Cost Trend Area Chart */}
              <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-2">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">Payroll Gross Salary Cost Trend</h3>
                <p className="text-xxs text-slate-400 mb-4">Total corporate spending per month in Rupees</p>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salaryTrendData}>
                      <defs>
                        <linearGradient id="colorSalary" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(val: number) => `₹${(val/100000).toFixed(1)}L`} />
                      <Tooltip formatter={(val: any) => [`₹${val.toLocaleString()}`, 'Total Outflow']} />
                      <Area type="monotone" dataKey="salary" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorSalary)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5.5 SCHEDULED REPORT AUTOMATION CENTER (PDR Section 4.11) */}
      {currentRole !== 'Employee' && (
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <Sliders size={16} className="text-brand-500" />
              <span>PDR Automated Scheduled Reports & Subscriptions</span>
            </h3>
            <span className="text-xxs px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-500 font-bold font-mono uppercase">
              {scheduledReports.length} Active Schedules
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xxs">
            {/* Form to Schedule */}
            <form onSubmit={handleAddScheduleReport} className="space-y-3 lg:col-span-1 border-r border-slate-100 dark:border-slate-800 pr-0 lg:pr-6">
              <span className="font-semibold text-slate-500 block">Create Automated Dispatch Schedule</span>
              
              <div>
                <label className="block text-slate-400 font-bold mb-1">Report Dataset Type</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="Workforce Roster">Workforce Headcount Roster</option>
                  <option value="Attendance Summary Sheet">Attendance Punch Logs Sheet</option>
                  <option value="Payroll Costs Outflow Statement">Payroll Costs Outflow Statement</option>
                  <option value="Compliance Returns & Filing ECR">Compliance Returns & Filing ECR</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Frequency Cycle</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="Daily">Daily at 18:00 IST</option>
                  <option value="Weekly">Weekly on Mondays</option>
                  <option value="Monthly">Monthly on 25th (LOP Cutoff)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Recipient Work Email</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="manager@vortex.com"
                    value={reportEmail}
                    onChange={(e) => setReportEmail(e.target.value)}
                    className="w-full pl-2.5 pr-10 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg text-slate-750 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                  <button type="submit" className="absolute right-1 top-1 p-1 bg-brand-500 hover:bg-brand-600 text-white rounded-md transition-colors">
                    <Send size={12} />
                  </button>
                </div>
              </div>
            </form>

            {/* List of Schedules */}
            <div className="lg:col-span-2 space-y-3.5 max-h-[200px] overflow-y-auto pr-1">
              <span className="font-semibold text-slate-500 block">Active Automation Schedules Registry</span>
              {scheduledReports.map(rep => (
                <div key={rep.id} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-slate-700 dark:text-slate-205">{rep.type}</span>
                      <span className="text-[10px] bg-indigo-500/10 text-indigo-500 font-bold font-mono px-2 py-0.5 rounded-full border border-indigo-500/10 uppercase">
                        {rep.freq}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xxs font-mono">Dispatches automatically to: {rep.email}</p>
                  </div>

                  <div className="flex items-center space-x-2.5">
                    <span className={`text-[10px] font-bold font-mono ${rep.active ? 'text-emerald-500' : 'text-slate-400'}`}>
                      {rep.active ? 'ACTIVE RUNNING' : 'PAUSED'}
                    </span>
                    <button
                      onClick={() => toggleReportStatus(rep.id)}
                      className={`px-2.5 py-1 rounded text-[10px] font-semibold border transition-all ${
                        rep.active
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 border-slate-200 dark:border-slate-750 hover:bg-slate-250'
                          : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                      }`}
                    >
                      {rep.active ? 'Pause' : 'Resume'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. ANNOUNCEMENT & NOTICE BOARD PANEL (Engagement) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
        
        {/* notice board */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <PartyPopper size={16} className="text-yellow-500" />
              <span>Engagement notice board</span>
            </h3>
            <span className="text-xxs text-slate-400 font-mono">MAY 2026</span>
          </div>

          <div className="space-y-3.5">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-lg flex items-start space-x-3">
              <span className="text-xl">🎂</span>
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">Upcoming Birthday Greetings</span>
                <span className="text-xxs text-slate-500 leading-tight block">Happy birthday to Rohan Mehta (Aero Logistics Specialist) celebrating on <strong>May 24th</strong>! HR team is organizing a short community cake cutting ceremony.</span>
              </div>
            </div>

            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-lg flex items-start space-x-3">
              <span className="text-xl">🚀</span>
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">Promotion Announcements</span>
                <span className="text-xxs text-slate-500 leading-tight block">Kudos to <strong>Vikram Rao</strong> on his promotion as Senior Technical Engineering Manager. Vikram has been instrumental in scaling our SaaS monorepos.</span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-lg flex items-start space-x-3">
              <span className="text-xl">👋</span>
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">Welcome New Joiners!</span>
                <span className="text-xxs text-slate-500 leading-tight block">Welcome **Sneha Reddy** joining Nexus Tech India Pvt Ltd as Software Engineer (E2) on <strong>June 1st, 2026</strong>. Happy onboarding!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Audit logging statistics */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1 flex items-center space-x-2">
              <Shield size={16} className="text-emerald-500" />
              <span>Multi-Tenant Security & Audit Trails</span>
            </h3>
            <p className="text-xxs text-slate-400 mb-4">Real-time isolation protocols and login logs</p>

            <div className="space-y-3 font-mono text-xxs border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex justify-between">
                <span className="text-slate-400">Database Engine</span>
                <span className="text-emerald-500 font-bold">POSTGRESQL (SIMULATED)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Data Isolation Rule</span>
                <span className="text-slate-600 dark:text-slate-300">WHERE company_id = '{selectedCompany.code}'</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">SSO Authentication</span>
                <span className="text-slate-500">JWT Token Security Enabled</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Active Encryption</span>
                <span className="text-indigo-500">SHA-256 Hash Protocol</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center text-xxs text-slate-400 mt-4">
            <span>Uptime target: 99.9% Cloud Node</span>
            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-bold font-mono">SESSION OK</span>
          </div>
        </div>
      </div>
    </div>
  );
};
