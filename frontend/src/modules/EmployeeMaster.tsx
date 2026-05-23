import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import { Employee } from '../data/mockData';
import {
  Search,
  Filter,
  UserCheck,
  TrendingUp,
  MapPin,
  Mail,
  Phone,
  Building,
  User,
  ShieldAlert,
  ArrowRightLeft,
  ChevronsUp,
  UserMinus,
  Briefcase
} from 'lucide-react';

export const EmployeeMaster: React.FC = () => {
  const { selectedCompany, currentRole } = useSession();
  const { employees, updateEmployee } = useEmployees();

  // Selected company workforce
  const companyEmployees = employees.filter(e => e.companyId === selectedCompany.id);

  // States
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  // Promotion/Transfer Drawer Form state
  const [showPromoPanel, setShowPromoPanel] = useState(false);
  const [newDesignation, setNewDesignation] = useState('');
  const [newGrade, setNewGrade] = useState('');
  const [newSalary, setNewSalary] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newManager, setNewManager] = useState('');

  const filteredEmployees = companyEmployees.filter(emp => {
    const matchesSearch = `${emp.firstName} ${emp.lastName} ${emp.employeeCode}`.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'All' || emp.departmentId === deptFilter;
    const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const getDeptName = (id: string) => {
    if (id === 'dept_hr') return 'Human Resources';
    if (id === 'dept_finance') return 'Finance & Accounts';
    if (id === 'dept_eng') return 'Engineering';
    if (id === 'dept_product') return 'Product Management';
    if (id === 'dept_ops') return 'Logistics Operations';
    if (id === 'dept_it') return 'Information Technology';
    return 'General';
  };

  const getDesigName = (id: string) => {
    if (id === 'desig_se') return 'Software Engineer';
    if (id === 'desig_sse') return 'Senior Software Engineer';
    if (id === 'desig_pm') return 'Product Manager';
    if (id === 'desig_hod') return 'Head of Department';
    if (id === 'desig_hr_dir') return 'HR Director';
    if (id === 'desig_hr_lead') return 'Senior HR Associate';
    if (id === 'desig_fin_analyst') return 'Finance Analyst';
    if (id === 'desig_fin_dir') return 'Chief Financial Officer';
    if (id === 'desig_ops_coord') return 'Logistics Coordinator';
    if (id === 'desig_ops_lead') return 'Operations Lead';
    if (id === 'desig_it_spec') return 'IT Support Specialist';
    return 'Associate';
  };

  const openPromoModal = (emp: Employee) => {
    setSelectedEmp(emp);
    setNewDesignation(emp.designationId);
    setNewGrade(emp.grade);
    setNewSalary(String(emp.salary.ctc));
    setNewDept(emp.departmentId);
    setNewManager(emp.reportingManagerId || '');
    setShowPromoPanel(true);
  };

  const handlePromotionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;

    const currentCtc = Number(newSalary);
    const basic = Math.round(currentCtc * 0.5 / 12);
    const hra = Math.round(basic * 0.5);
    const specialAllowance = Math.round(basic * 0.3);
    const otherAllowances = Math.round(currentCtc / 12) - (basic + hra + specialAllowance);

    const updated: Employee = {
      ...selectedEmp,
      designationId: newDesignation,
      grade: newGrade,
      departmentId: newDept,
      reportingManagerId: newManager || null,
      salary: {
        ctc: currentCtc,
        basic,
        hra,
        specialAllowance,
        otherAllowances
      }
    };

    updateEmployee(updated);
    setShowPromoPanel(false);
    setSelectedEmp(null);
    alert('Employee Promotion and Transfer executed successfully! Compensation structures updated.');
  };

  const handleTerminate = (emp: Employee) => {
    if (confirm(`Are you sure you want to trigger the separation/termination process for ${emp.firstName} ${emp.lastName}?`)) {
      const updated: Employee = {
        ...emp,
        status: 'Separated'
      };
      updateEmployee(updated);
      alert('Employee marked as Separated. Full & Final (F&F) calculations are now enabled in the Payroll Module.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER TITLE */}
      <div>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">Employee lifecycle directory</h2>
        <p className="text-xxs text-slate-400 mt-0.5">Centralized workforce master lists, corporate hierarchies, promotions, and exits tracker.</p>
      </div>

      {/* FILTER CONTROLS */}
      <div className="glass-panel p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search by name, ID code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          <div className="flex items-center space-x-1.5 text-xxs text-slate-400 font-semibold uppercase">
            <Filter size={12} />
            <span>Filters:</span>
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xxs text-slate-600 dark:text-slate-350 focus:outline-none"
          >
            <option value="All">All Departments</option>
            <option value="dept_eng">Engineering</option>
            <option value="dept_hr">HR Support</option>
            <option value="dept_finance">Finance</option>
            <option value="dept_ops">Logistics</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xxs text-slate-600 dark:text-slate-350 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Probation">Probation</option>
            <option value="Onboarding">Onboarding</option>
            <option value="Separated">Separated</option>
          </select>
        </div>
      </div>

      {/* CORE LIST GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEmployees.map(emp => (
          <div key={emp.id} className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-md transition-all duration-200 animate-fade-in flex flex-col justify-between">
            <div className="p-5 space-y-4">
              
              {/* Profile Card Header */}
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <img
                    src={emp.avatar}
                    alt={emp.firstName}
                    className="w-12 h-12 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
                  />
                  <div>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 block leading-tight">
                      {emp.firstName} {emp.lastName}
                    </span>
                    <span className="text-xxs text-slate-400 font-mono mt-0.5 block">{emp.employeeCode}</span>
                  </div>
                </div>
                
                <span className={`text-xxs px-2.5 py-0.5 rounded-full font-bold font-mono ${
                  emp.status === 'Active'
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : emp.status === 'Probation'
                      ? 'bg-amber-500/10 text-amber-600'
                      : emp.status === 'Onboarding'
                        ? 'bg-blue-500/10 text-blue-600'
                        : 'bg-rose-500/10 text-rose-600'
                }`}>
                  {emp.status.toUpperCase()}
                </span>
              </div>

              {/* Work information */}
              <div className="space-y-2 text-xxs text-slate-500 border-t border-b border-slate-100 dark:border-slate-800 py-3">
                <div className="flex items-center space-x-2">
                  <Briefcase size={12} className="text-slate-400 shrink-0" />
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {getDesigName(emp.designationId)} ({emp.grade})
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Building size={12} className="text-slate-400 shrink-0" />
                  <span>{getDeptName(emp.departmentId)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin size={12} className="text-slate-400 shrink-0" />
                  <span>{emp.location} HQ Office</span>
                </div>
                <div className="flex items-center space-x-2">
                  <User size={12} className="text-slate-400 shrink-0" />
                  <span>Reporter: {emp.reportingManagerId ? companyEmployees.find(e => e.id === emp.reportingManagerId)?.firstName + ' ' + companyEmployees.find(e => e.id === emp.reportingManagerId)?.lastName : 'CEO Office'}</span>
                </div>
              </div>

              {/* Contact Information details */}
              <div className="space-y-1.5 text-xxs text-slate-400">
                <div className="flex items-center space-x-2">
                  <Mail size={11} className="shrink-0" />
                  <span>{emp.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone size={11} className="shrink-0" />
                  <span>{emp.phone}</span>
                </div>
              </div>

            </div>

            {/* Admin State Managers (Promotion / Exit buttons) */}
            {(currentRole === 'Super Admin' || currentRole === 'HR Admin') && emp.status !== 'Separated' && (
              <div className="bg-slate-50/80 dark:bg-slate-900/60 px-5 py-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xxs">
                <button
                  onClick={() => openPromoModal(emp)}
                  className="flex items-center space-x-1 hover:text-brand-500 font-semibold transition-colors"
                >
                  <ChevronsUp size={13} />
                  <span>Promote / Transfer</span>
                </button>
                <button
                  onClick={() => handleTerminate(emp)}
                  className="flex items-center space-x-1 hover:text-rose-500 text-slate-400 transition-colors font-semibold"
                >
                  <UserMinus size={13} />
                  <span>Record Exit</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* PROMOTION / COMPENSATIONS DRAWER PANEL */}
      {showPromoPanel && selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative">
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center space-x-2 mb-1">
              <ArrowRightLeft className="text-brand-500" size={18} />
              <span>Promote or Transfer Employee</span>
            </h3>
            <p className="text-xxs text-slate-400 mb-4">
              Apply changes for **{selectedEmp.firstName} {selectedEmp.lastName}** ({selectedEmp.employeeCode}).
            </p>

            <form onSubmit={handlePromotionSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Department</label>
                <select
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="dept_eng">Engineering</option>
                  <option value="dept_hr">Human Resources</option>
                  <option value="dept_finance">Finance & Accounts</option>
                  <option value="dept_ops">Logistics Operations</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Designation</label>
                <select
                  value={newDesignation}
                  onChange={(e) => setNewDesignation(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="desig_se">Software Engineer</option>
                  <option value="desig_sse">Senior Software Engineer</option>
                  <option value="desig_pm">Product Manager</option>
                  <option value="desig_hod">Head of Department</option>
                  <option value="desig_hr_lead">Senior HR Associate</option>
                  <option value="desig_fin_analyst">Finance Analyst</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Band Grade</label>
                  <input
                    type="text"
                    required
                    value={newGrade}
                    onChange={(e) => setNewGrade(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                    placeholder="E3"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">CTC Annual (₹)</label>
                  <input
                    type="number"
                    required
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                    placeholder="1200000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Reporting Manager</label>
                <select
                  value={newManager}
                  onChange={(e) => setNewManager(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="">CEO Office / Direct Board</option>
                  {companyEmployees.filter(e => e.id !== selectedEmp.id).map(mgr => (
                    <option key={mgr.id} value={mgr.id}>
                      {mgr.firstName} {mgr.lastName} ({mgr.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg text-xs transition-colors shadow-sm"
                >
                  Commit Promotion Details
                </button>
                <button
                  type="button"
                  onClick={() => setShowPromoPanel(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 font-semibold rounded-lg text-xs transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
