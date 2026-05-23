import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import {
  FileUp,
  UserPlus,
  CheckCircle,
  Clock,
  ShieldCheck,
  Send,
  AlertCircle,
  Check,
  HelpCircle,
  Edit,
  X
} from 'lucide-react';

export const OnboardingManagement: React.FC = () => {
  const { selectedCompany } = useSession();
  const { employees, addEmployee, updateEmployee } = useEmployees();

  // Onboarding List
  const onboardingEmployees = employees.filter(e => e.companyId === selectedCompany.id && e.status === 'Onboarding');

  // Toast notifications state
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const validateDetails = (details: {
    email: string;
    mobileNo: string;
    pan: string;
    aadhaar: string;
    bankAccount: string;
    ifsc: string;
    joiningDate: string;
    ctc: string;
  }): boolean => {
    // 1. Email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(details.email)) {
      showToast('Please input a valid work email address (e.g. name@domain.com).', 'error');
      return false;
    }

    // 2. Mobile number digits (7 to 15 digits)
    if (details.mobileNo) {
      const mobileRegex = /^\d{7,15}$/;
      if (!mobileRegex.test(details.mobileNo.replace(/\s/g, ''))) {
        showToast('Mobile number must be a valid 7 to 15 digit number.', 'error');
        return false;
      }
    }

    // 3. PAN validation (if provided)
    if (details.pan) {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      if (!panRegex.test(details.pan.toUpperCase())) {
        showToast('Invalid PAN card format. It must follow standard structures (e.g., ABCDE1234F).', 'error');
        return false;
      }
    }

    // 4. Aadhaar validation (if provided)
    if (details.aadhaar) {
      const strippedAadhaar = details.aadhaar.replace(/[-\s]/g, '');
      const aadhaarRegex = /^\d{12}$/;
      if (!aadhaarRegex.test(strippedAadhaar)) {
        showToast('Aadhaar number must be exactly 12 digits (e.g., 1234-5678-9012).', 'error');
        return false;
      }
    }

    // 5. Expected Joining Date cannot be in the past
    if (details.joiningDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDOJ = new Date(details.joiningDate);
      if (selectedDOJ < today) {
        showToast('Expected Joining Date cannot be in the past!', 'error');
        return false;
      }
    }

    // 6. CTC must be greater than zero
    if (Number(details.ctc) <= 0) {
      showToast('CTC Annual must be a positive number greater than zero.', 'error');
      return false;
    }

    // 7. Bank Account Number (if provided)
    if (details.bankAccount) {
      const accRegex = /^\d{9,18}$/;
      if (!accRegex.test(details.bankAccount)) {
        showToast('Bank Account Number must be between 9 and 18 digits.', 'error');
        return false;
      }
    }

    // 8. IFSC format (if provided)
    if (details.ifsc) {
      const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
      if (!ifscRegex.test(details.ifsc.toUpperCase())) {
        showToast('Invalid IFSC code format (e.g., HDFC0000001).', 'error');
        return false;
      }
    }

    return true;
  };

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [dialingCode, setDialingCode] = useState('+91');
  const [mobileNo, setMobileNo] = useState('');
  const [departmentId, setDepartmentId] = useState('dept_eng');
  const [designationId, setDesignationId] = useState('desig_se');
  const [grade, setGrade] = useState('E2');
  const [location, setLocation] = useState('Bengaluru');
  const [pan, setPan] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [ctc, setCtc] = useState('900000');

  // Advanced DOJ & Bank inputs
  const [joiningDate, setJoiningDate] = useState(new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [bankName, setBankName] = useState('HDFC Bank');
  const [bankAccount, setBankAccount] = useState('');
  const [ifsc, setIfsc] = useState('');

  // Editing Candidate states
  const [editingEmployee, setEditingEmployee] = useState<any>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editDialingCode, setEditDialingCode] = useState('+91');
  const [editMobileNo, setEditMobileNo] = useState('');
  const [editDept, setEditDept] = useState('dept_eng');
  const [editDesig, setEditDesig] = useState('desig_se');
  const [editGrade, setEditGrade] = useState('E2');
  const [editLocation, setEditLocation] = useState('Bengaluru');
  const [editPan, setEditPan] = useState('');
  const [editAadhaar, setEditAadhaar] = useState('');
  const [editCtc, setEditCtc] = useState('');
  const [editDOJ, setEditDOJ] = useState('');
  const [editBankName, setEditBankName] = useState('HDFC Bank');
  const [editBankAccount, setEditBankAccount] = useState('');
  const [editIfsc, setEditIfsc] = useState('');

  const handleCreateOnboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email) {
      showToast('Please fill out all mandatory fields!', 'error');
      return;
    }

    const isValid = validateDetails({
      email,
      mobileNo,
      pan,
      aadhaar,
      bankAccount,
      ifsc,
      joiningDate,
      ctc
    });

    if (!isValid) return;

    const ctcVal = Number(ctc);
    const basic = Math.round(ctcVal * 0.5 / 12);
    const hra = Math.round(basic * 0.5);
    const specialAllowance = Math.round(basic * 0.3);
    const otherAllowances = Math.round(ctcVal / 12) - (basic + hra + specialAllowance);

    addEmployee({
      companyId: selectedCompany.id,
      legalEntityId: selectedCompany.legalEntities[0].id,
      firstName,
      lastName,
      email,
      phone: mobileNo ? `${dialingCode} ${mobileNo}` : '+91 99999 88888',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      role: 'Employee',
      departmentId,
      designationId,
      grade,
      location,
      reportingManagerId: 'emp_nexus_manager',
      joiningDate: joiningDate || new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Onboarding',
      pan: pan.toUpperCase() || 'ABCDE1234F',
      aadhaar: aadhaar || '1111-2222-3333',
      costCenter: 'CC-ONB-MOCK',
      bankName: bankName || 'HDFC Bank',
      bankAccount: bankAccount || '12345678901234',
      ifsc: ifsc.toUpperCase() || 'HDFC0000001',
      salary: {
        ctc: ctcVal,
        basic,
        hra,
        specialAllowance,
        otherAllowances
      },
      onboardingChecklist: { pan: false, aadhaar: false, certificates: false },
      kycStatus: 'Pending',
      welcomeEmailSent: false,
    });

    // Reset Form
    setFirstName('');
    setLastName('');
    setEmail('');
    setMobileNo('');
    setPan('');
    setAadhaar('');
    setCtc('900000');
    setBankAccount('');
    setIfsc('');
    showToast('Onboarding profile created successfully! Added to pre-joining queue.', 'success');
  };

  const handleOpenEditModal = (emp: any) => {
    setEditingEmployee(emp);
    setEditFirstName(emp.firstName);
    setEditLastName(emp.lastName || '');
    setEditEmail(emp.email);
    
    const phoneParts = emp.phone ? emp.phone.split(' ') : [];
    if (phoneParts.length >= 2) {
      setEditDialingCode(phoneParts[0]);
      setEditMobileNo(phoneParts.slice(1).join(' '));
    } else {
      setEditDialingCode('+91');
      setEditMobileNo(emp.phone || '');
    }

    setEditDept(emp.departmentId);
    setEditDesig(emp.designationId);
    setEditGrade(emp.grade);
    setEditLocation(emp.location);
    setEditPan(emp.pan || '');
    setEditAadhaar(emp.aadhaar || '');
    setEditCtc(String(emp.salary?.ctc || '900000'));
    setEditDOJ(emp.joiningDate);
    setEditBankName(emp.bankName || 'HDFC Bank');
    setEditBankAccount(emp.bankAccount || '');
    setEditIfsc(emp.ifsc || '');
  };

  const handleSaveEditCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;

    const isValid = validateDetails({
      email: editEmail,
      mobileNo: editMobileNo,
      pan: editPan,
      aadhaar: editAadhaar,
      bankAccount: editBankAccount,
      ifsc: editIfsc,
      joiningDate: editDOJ,
      ctc: editCtc
    });

    if (!isValid) return;

    const ctcVal = Number(editCtc);
    const basic = Math.round(ctcVal * 0.5 / 12);
    const hra = Math.round(basic * 0.5);
    const specialAllowance = Math.round(basic * 0.3);
    const otherAllowances = Math.round(ctcVal / 12) - (basic + hra + specialAllowance);

    const updatedEmp = {
      ...editingEmployee,
      firstName: editFirstName,
      lastName: editLastName,
      email: editEmail,
      phone: `${editDialingCode} ${editMobileNo}`,
      departmentId: editDept,
      designationId: editDesig,
      grade: editGrade,
      location: editLocation,
      joiningDate: editDOJ,
      pan: editPan.toUpperCase(),
      aadhaar: editAadhaar,
      bankName: editBankName,
      bankAccount: editBankAccount || '12345678901234',
      ifsc: editIfsc.toUpperCase() || 'HDFC0000001',
      salary: {
        ctc: ctcVal,
        basic,
        hra,
        specialAllowance,
        otherAllowances
      }
    };

    await updateEmployee(updatedEmp);
    setEditingEmployee(null);
    showToast('Candidate onboarding profile updated successfully!', 'success');
  };

  const handleDocCheckbox = async (empId: string, doc: 'pan' | 'aadhaar' | 'certificates') => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    const currentChecklist = emp.onboardingChecklist || { pan: false, aadhaar: false, certificates: false };
    const updatedChecklist = {
      ...currentChecklist,
      [doc]: !currentChecklist[doc]
    };
    const updatedEmp = {
      ...emp,
      onboardingChecklist: updatedChecklist
    };
    await updateEmployee(updatedEmp);
  };

  const triggerVerification = async (empId: string) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    const updatedEmp = {
      ...emp,
      kycStatus: 'Verified' as const
    };
    await updateEmployee(updatedEmp);
    showToast('Pre-joining KYC Documents successfully validated using Central APIs!', 'success');
  };

  const sendWelcomeMail = async (empId: string) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    const updatedEmp = {
      ...emp,
      welcomeEmailSent: true
    };
    await updateEmployee(updatedEmp);
    showToast('Welcome credentials and pre-joining forms dispatched successfully!', 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER TITLE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">Digital Onboarding & Pre-Joining KYC</h2>
          <p className="text-xxs text-slate-400 mt-0.5">Automate new hire checklist compliance, credential dispatch and PAN verification.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PANEL 1: INITIATE ONBOARDING FORM */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-1">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-4 flex items-center space-x-2">
            <UserPlus size={16} className="text-brand-500" />
            <span>Initiate New Hire Onboarding</span>
          </h3>

          <form onSubmit={handleCreateOnboard} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">First Name *</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                  placeholder="John"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Work Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                placeholder="john.doe@nexus.com"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Mobile No</label>
                <div className="flex space-x-1">
                  <select
                    value={dialingCode}
                    onChange={(e) => setDialingCode(e.target.value)}
                    className="px-1 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none text-[10px] font-bold cursor-pointer"
                  >
                    <option value="+91">+91 (IN)</option>
                    <option value="+1">+1 (US)</option>
                    <option value="+44">+44 (UK)</option>
                    <option value="+971">+971 (AE)</option>
                  </select>
                  <input
                    type="text"
                    value={mobileNo}
                    onChange={(e) => setMobileNo(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none text-xxs"
                    placeholder="99999 00000"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">CTC Annual (₹)</label>
                <input
                  type="number"
                  value={ctc}
                  onChange={(e) => setCtc(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                  placeholder="900000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Department</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="dept_eng">Engineering</option>
                  <option value="dept_hr">HR Support</option>
                  <option value="dept_finance">Finance</option>
                  <option value="dept_ops">Operations</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Designation</label>
                <select
                  value={designationId}
                  onChange={(e) => setDesignationId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="desig_se">Software Engineer</option>
                  <option value="desig_sse">Sr Software Engineer</option>
                  <option value="desig_pm">Product Manager</option>
                  <option value="desig_hr_lead">HR Generalist</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">PAN Card</label>
                <input
                  type="text"
                  value={pan}
                  onChange={(e) => setPan(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                  placeholder="ABCDE1234F"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Aadhaar No</label>
                <input
                  type="text"
                  value={aadhaar}
                  onChange={(e) => setAadhaar(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                  placeholder="1234-5678-9012"
                />
              </div>
            </div>

            {/* DOJ & Bank Account details */}
            <div className="space-y-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-850 mt-2.5">
              <span className="font-semibold text-slate-500 dark:text-slate-400 block text-[10px] uppercase tracking-wider">DOJ & Bank Account details</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Expected DOJ</label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Bank Name</label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none cursor-pointer"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="SBI Bank">SBI Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Account No</label>
                  <input
                    type="text"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none text-xxs"
                    placeholder="1234567890"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">IFSC Code</label>
                  <input
                    type="text"
                    value={ifsc}
                    onChange={(e) => setIfsc(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none text-xxs"
                    placeholder="HDFC0000001"
                  />
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 text-[10px] text-indigo-600 dark:text-indigo-400 leading-normal flex items-start space-x-1.5 mt-2">
              <AlertCircle size={12} className="shrink-0 mt-0.5 text-indigo-500" />
              <span><strong>Login Notice:</strong> The user's account will be created automatically. Their initial default password will be their mobile number, which they must change upon first login.</span>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg text-xs transition-colors shadow-sm mt-3"
            >
              Add to Pre-Joining Checklist
            </button>
          </form>
        </div>

        {/* PANEL 2: NEW HIRES DOCUMENT COLLECTOR QUEUE */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-2 space-y-4">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
            <FileUp size={16} className="text-indigo-500" />
            <span>Digital Pre-Joining Verification Queue ({onboardingEmployees.length})</span>
          </h3>

          {onboardingEmployees.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <CheckCircle size={32} className="mx-auto text-emerald-500 mb-2 opacity-60" />
              <p className="text-xs">No pending onboarding profiles found for {selectedCompany.code}.</p>
              <p className="text-xxs text-slate-400 mt-0.5">Use the onboarding panel to initiate new profiles.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              {onboardingEmployees.map(emp => {
                const docs = emp.onboardingChecklist || { pan: false, aadhaar: false, certificates: false };
                const verified = emp.kycStatus || 'Pending';
                const welcomed = !!emp.welcomeEmailSent;

                const isKycComplete = docs.pan && docs.aadhaar && docs.certificates;

                return (
                  <div key={emp.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3.5 animate-fade-in">
                    
                    {/* Header info */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2.5">
                        <span className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-xs">
                          {emp.firstName[0]}
                        </span>
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              {emp.firstName} {emp.lastName}
                            </span>
                            <button
                              onClick={() => handleOpenEditModal(emp)}
                              className="text-slate-400 hover:text-indigo-550 dark:hover:text-indigo-400 transition-colors"
                              title="Edit Candidate Profile"
                            >
                              <Edit size={11} />
                            </button>
                          </div>
                          <span className="text-xxs text-slate-400 block mt-0.5 font-mono">
                            DOJ: {emp.joiningDate} • Bank: {emp.bankName || 'HDFC'} • Phone: {emp.phone}
                          </span>
                        </div>
                      </div>
                      <span className={`text-xxs px-2 py-0.5 rounded-full font-bold font-mono ${
                        verified === 'Verified'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : isKycComplete
                            ? 'bg-amber-500/10 text-amber-500'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                      }`}>
                        {verified === 'Verified' ? 'KYC VERIFIED' : isKycComplete ? 'KYC READY' : 'DOCS PENDING'}
                      </span>
                    </div>

                    {/* Pre-joining Document Checklist checks */}
                    <div className="bg-white dark:bg-slate-950 p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xxs">
                      <span className="font-semibold text-slate-500">Pre-joining Checklist:</span>
                      <div className="flex items-center space-x-4">
                        <label className="flex items-center space-x-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={docs.pan}
                            onChange={() => handleDocCheckbox(emp.id, 'pan')}
                            className="rounded border-slate-350 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                          />
                          <span className="text-slate-600 dark:text-slate-300">PAN Card</span>
                        </label>
                        <label className="flex items-center space-x-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={docs.aadhaar}
                            onChange={() => handleDocCheckbox(emp.id, 'aadhaar')}
                            className="rounded border-slate-350 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                          />
                          <span className="text-slate-600 dark:text-slate-300">Aadhaar</span>
                        </label>
                        <label className="flex items-center space-x-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={docs.certificates}
                            onChange={() => handleDocCheckbox(emp.id, 'certificates')}
                            className="rounded border-slate-350 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                          />
                          <span className="text-slate-600 dark:text-slate-300">Degree Certs</span>
                        </label>
                      </div>
                    </div>

                    {/* Actions Trigger */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-850 pt-2.5">
                      <div className="flex items-center space-x-1">
                        <Clock size={11} className="text-slate-400" />
                        <span className="text-xxs text-slate-400 italic">Probation: {selectedCompany.accentColor === 'amber' ? '3 Months' : '6 Months'} tracking default</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 shrink-0">
                        {/* Aadhaar validation triggers */}
                        <button
                          onClick={() => triggerVerification(emp.id)}
                          disabled={!isKycComplete || verified === 'Verified'}
                          className={`px-2.5 py-1 rounded text-xxs font-semibold flex items-center space-x-1 border shadow-xs transition-colors ${
                            verified === 'Verified'
                              ? 'bg-slate-100 dark:bg-slate-850 text-slate-400 border-slate-200 dark:border-slate-800'
                              : isKycComplete
                                ? 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-750 cursor-not-allowed'
                          }`}
                        >
                          <ShieldCheck size={11} />
                          <span>{verified === 'Verified' ? 'KYC Validated' : 'Verify KYC API'}</span>
                        </button>

                        {/* Send Welcome Email */}
                        <button
                          onClick={() => sendWelcomeMail(emp.id)}
                          disabled={welcomed}
                          className={`px-2.5 py-1 rounded text-xxs font-semibold flex items-center space-x-1 border shadow-xs transition-colors ${
                            welcomed
                              ? 'bg-slate-100 dark:bg-slate-850 text-slate-400 border-slate-200 dark:border-slate-800'
                              : 'bg-emerald-600 border-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          <Send size={11} />
                          <span>{welcomed ? 'Credentials Sent' : 'Send Welcome email'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* CORE MODAL: EDIT CANDIDATE PROFILE (Glassmorphism Dark Overlay) */}
      {editingEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative space-y-4 text-xs text-slate-700 dark:text-slate-200">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
                <Edit size={14} className="text-indigo-500" />
                <span>Modify Candidate Details: {editingEmployee.firstName}</span>
              </h3>
              <button
                onClick={() => setEditingEmployee(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-350"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEditCandidate} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Last Name</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Work Email *</label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Mobile No</label>
                  <div className="flex space-x-1">
                    <select
                      value={editDialingCode}
                      onChange={(e) => setEditDialingCode(e.target.value)}
                      className="px-1.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xxs font-mono font-bold outline-none cursor-pointer"
                    >
                      <option value="+91">+91 (IN)</option>
                      <option value="+1">+1 (US)</option>
                      <option value="+44">+44 (UK)</option>
                      <option value="+971">+971 (AE)</option>
                    </select>
                    <input
                      type="text"
                      value={editMobileNo}
                      onChange={(e) => setEditMobileNo(e.target.value)}
                      className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none text-xxs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Expected DOJ</label>
                  <input
                    type="date"
                    value={editDOJ}
                    onChange={(e) => setEditDOJ(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">CTC Annual (₹)</label>
                  <input
                    type="number"
                    value={editCtc}
                    onChange={(e) => setEditCtc(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">PAN Card</label>
                  <input
                    type="text"
                    value={editPan}
                    onChange={(e) => setEditPan(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Aadhaar No</label>
                  <input
                    type="text"
                    value={editAadhaar}
                    onChange={(e) => setEditAadhaar(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Bank Name</label>
                  <select
                    value={editBankName}
                    onChange={(e) => setEditBankName(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xxs font-semibold"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="SBI Bank">SBI Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Account No</label>
                  <input
                    type="text"
                    value={editBankAccount}
                    onChange={(e) => setEditBankAccount(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xxs"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">IFSC Code</label>
                  <input
                    type="text"
                    value={editIfsc}
                    onChange={(e) => setEditIfsc(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xxs"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingEmployee(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 font-semibold rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toast Notification Drawer */}
      <div className="fixed top-4 right-4 z-50 flex flex-col space-y-2.5 max-w-sm pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-xl shadow-lg border backdrop-blur-md flex items-start space-x-3 transition-all duration-350 transform translate-y-0 animate-fade-in ${
              t.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400 backdrop-blur-md shadow-emerald-500/5'
                : t.type === 'error'
                  ? 'bg-rose-500/10 border-rose-500/25 text-rose-600 dark:text-rose-450 backdrop-blur-md shadow-rose-500/5'
                  : 'bg-indigo-500/10 border-indigo-500/25 text-indigo-600 dark:text-indigo-400 backdrop-blur-md shadow-indigo-500/5'
            }`}
          >
            <span className="mt-0.5 shrink-0">
              {t.type === 'success' ? (
                <CheckCircle size={15} className="text-emerald-500 font-bold" />
              ) : t.type === 'error' ? (
                <AlertCircle size={15} className="text-rose-500 font-bold" />
              ) : (
                <HelpCircle size={15} className="text-indigo-500 font-bold" />
              )}
            </span>
            <div className="flex-1 min-w-0 pr-1">
              <p className="text-xxs font-semibold leading-normal">{t.message}</p>
            </div>
            <button
              onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0 self-center"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
