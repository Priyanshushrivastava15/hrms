import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import {
  FileUp,
  FileText,
  Printer,
  ChevronRight,
  UserCheck,
  Send,
  Calendar,
  Sparkles,
  Download
} from 'lucide-react';

export const LettersModule: React.FC = () => {
  const { selectedCompany, currentRole } = useSession();
  const { employees } = useEmployees();

  // Active workforce under company
  const companyEmployees = employees.filter(e => e.companyId === selectedCompany.id);

  // States
  const [selectedLetter, setSelectedLetter] = useState<'offer' | 'warning' | 'confirmation' | 'relieving'>('offer');
  const [empId, setEmpId] = useState(companyEmployees[4]?.id || ''); // Default to Ananya
  const [dateField, setDateField] = useState('2026-05-22');
  const [extraText, setExtraText] = useState('We are extremely pleased with your performance during the review period and look forward to your contributions.');
  const [salaryCtc, setSalaryCtc] = useState('1200000');

  const activeEmp = companyEmployees.find(e => e.id === empId) || companyEmployees[0];

  const getDesigName = (id: string) => {
    if (id === 'desig_se') return 'Software Engineer';
    if (id === 'desig_sse') return 'Senior Software Engineer';
    if (id === 'desig_pm') return 'Product Manager';
    if (id === 'desig_hod') return 'Head of Department';
    if (id === 'desig_hr_dir') return 'HR Director';
    if (id === 'desig_hr_lead') return 'Senior HR Associate';
    if (id === 'desig_fin_analyst') return 'Finance Analyst';
    return 'Associate';
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER TITLE */}
      <div>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">HR Letters & Standardized templates</h2>
        <p className="text-xxs text-slate-400 mt-0.5">Generate Offer, Warning, Relieving, and Confirmation letters instantly with PDF-printable formats.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
        
        {/* LEFT COLUMN: OPTIONS CONTROLLERS */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 lg:col-span-1 space-y-4">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
            <FileText size={16} className="text-brand-500" />
            <span>Generate Document parameters</span>
          </h3>

          <div className="space-y-3.5 text-xxs">
            {/* Letter selector */}
            <div>
              <label className="block text-slate-400 font-bold mb-1">Select Document Template</label>
              <div className="grid grid-cols-2 gap-1.5 font-semibold text-slate-600 dark:text-slate-350">
                {[
                  { id: 'offer', label: 'Offer Letter' },
                  { id: 'warning', label: 'Warning Memo' },
                  { id: 'confirmation', label: 'Confirmation' },
                  { id: 'relieving', label: 'Relieving Slip' }
                ].map(btn => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setSelectedLetter(btn.id as any)}
                    className={`p-2 rounded-lg border text-center transition-colors ${
                      selectedLetter === btn.id
                        ? 'bg-indigo-500 border-indigo-500 text-white'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Employee Selector */}
            <div>
              <label className="block text-slate-400 font-bold mb-1">Target Recipient Employee</label>
              <select
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500"
              >
                {companyEmployees.map(e => (
                  <option key={e.id} value={e.id}>
                    {e.firstName} {e.lastName} ({e.employeeCode})
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Date */}
            <div>
              <label className="block text-slate-400 font-bold mb-1">Document Date</label>
              <input
                type="date"
                value={dateField}
                onChange={(e) => setDateField(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500"
              />
            </div>

            {/* Salary only for Offer */}
            {selectedLetter === 'offer' && (
              <div>
                <label className="block text-slate-400 font-bold mb-1">Salary Offering CTC (Annual ₹)</label>
                <input
                  type="number"
                  value={salaryCtc}
                  onChange={(e) => setSalaryCtc(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500"
                />
              </div>
            )}

            {/* Custom Notes */}
            <div>
              <label className="block text-slate-400 font-bold mb-1">Custom Paragraph Context</label>
              <textarea
                rows={4}
                value={extraText}
                onChange={(e) => setExtraText(e.target.value)}
                placeholder="Include custom guidelines..."
                className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            {/* Actions triggers */}
            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={handlePrint}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm flex items-center justify-center space-x-1.5"
              >
                <Printer size={13} />
                <span>Print Document</span>
              </button>
              <button
                onClick={() => alert('Document has been securely dispatched to Employee e-signature portal.')}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-sm flex items-center justify-center"
                title="Send via Email for digital signature"
              >
                <Send size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: GORGEOUS PRINTABLE PREVIEW SHEET */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-8 lg:col-span-2 space-y-6 text-xxs overflow-y-auto max-h-[520px] bg-white text-slate-800 font-sans shadow-lg relative border-t-8 border-brand-500">
          
          {/* Watermark for visual premium */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
            <span className="text-8xl font-bold font-mono rotate-12">{selectedCompany.code}</span>
          </div>

          {/* Letterhead */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div className="space-y-0.5 text-left">
              <span className="text-lg font-bold text-slate-900 flex items-center space-x-1.5">
                <span>{selectedCompany.logo}</span>
                <span>{selectedCompany.name}</span>
              </span>
              <p className="text-slate-400 font-mono text-[9px] max-w-xs">{selectedCompany.legalEntities[0].address}</p>
            </div>
            <div className="text-right text-slate-400 font-mono text-[9px]">
              <span>Corporate Code: {selectedCompany.legalEntities[0].code}</span>
              <span className="block">GSTN PAN: {selectedCompany.legalEntities[0].pan}</span>
            </div>
          </div>

          {/* Letter Details */}
          <div className="space-y-4 text-left leading-relaxed">
            <div className="flex justify-between items-center text-[10px]">
              <span className="font-mono text-slate-400">Ref: {selectedCompany.code}/HR/{selectedLetter.toUpperCase()}/2026</span>
              <span className="font-semibold text-slate-600">Date: {new Date(dateField).toLocaleDateString()}</span>
            </div>

            {/* Recipient */}
            <div className="space-y-0.5 text-slate-700 font-semibold">
              <p className="font-bold text-slate-900 text-xs">To,</p>
              <p className="text-slate-800">{activeEmp ? `${activeEmp.firstName} ${activeEmp.lastName}` : 'Candidate Recipient'}</p>
              <p>Designation: {activeEmp ? getDesigName(activeEmp.designationId) : 'Software Specialist'}</p>
              <p>Location Office: {activeEmp ? activeEmp.location : 'Bengaluru'}</p>
            </div>

            <div className="h-px bg-slate-100 my-2" />

            {/* SUBJECT */}
            <p className="font-bold text-center text-slate-900 uppercase underline text-[10px] tracking-wide">
              {selectedLetter === 'offer' && 'Subject: Appointment Letter & Salary Compensation Proposal'}
              {selectedLetter === 'warning' && 'Subject: Warning Memo - Performance Review Warning'}
              {selectedLetter === 'confirmation' && 'Subject: Confirmation of Employment Services'}
              {selectedLetter === 'relieving' && 'Subject: Relieving Letter & Release of Service Obligations'}
            </p>

            {/* LETTER BODY CONTENT */}
            {selectedLetter === 'offer' && (
              <div className="space-y-3 text-slate-600">
                <p>Dear {activeEmp ? activeEmp.firstName : 'Candidate'},</p>
                <p>
                  With reference to your technical interviews with the Engineering Board, we are extremely pleased to offer you the position of **{activeEmp ? getDesigName(activeEmp.designationId) : 'Software Engineer'}** (Grade {activeEmp ? activeEmp.grade : 'E2'}) at **{selectedCompany.name}**.
                </p>
                <p>
                  Your consolidated annual CTC compensation package will be **₹{Number(salaryCtc).toLocaleString()}** (Rupees Only), processed in equal monthly basic payouts. Detailed breakdown lists of HRA, PF deductions, and professional professional tax metrics are attached in Annexure-A.
                </p>
                <p>{extraText}</p>
                <p>Please return a digitally signed copy of this offering as confirmation of acceptance.</p>
              </div>
            )}

            {selectedLetter === 'warning' && (
              <div className="space-y-3 text-slate-600">
                <p>Dear {activeEmp ? activeEmp.firstName : 'Employee'},</p>
                <p>
                  This warning memo is in reference to your performance reviews and work log compliance records spanning the recent quarter. It has been observed that critical milestones in assigned modules have been missed and attendance regularizations have been marked late repeatedly.
                </p>
                <p>{extraText}</p>
                <p>Please note that failure to demonstrate significant improvements within the next 30 days will lead to strict administrative review or termination protocol.</p>
              </div>
            )}

            {selectedLetter === 'confirmation' && (
              <div className="space-y-3 text-slate-600">
                <p>Dear {activeEmp ? activeEmp.firstName : 'Employee'},</p>
                <p>
                  Following your successful completion of the **{selectedCompany.accentColor === 'amber' ? '3 Months' : '6 Months'} Probation Period** on {new Date(dateField).toLocaleDateString()}, we are highly pleased to confirm your appointment services as a permanent Software Associate.
                </p>
                <p>{extraText}</p>
                <p>We are delighted to have you as part of our scaling enterprise team and look forward to your continuing growth milestones.</p>
              </div>
            )}

            {selectedLetter === 'relieving' && (
              <div className="space-y-3 text-slate-600">
                <p>Dear {activeEmp ? activeEmp.firstName : 'Employee'},</p>
                <p>
                  This relieving letter confirms that your resignation has been accepted and you are officially relieved from the services of **{selectedCompany.name}** at the close of working hours on **{new Date(dateField).toLocaleDateString()}**.
                </p>
                <p>
                  Your full & final F&F settlements calculations have been processed, and all assets (company laptops, mobile phones) have been recovered successfully by the IT Admin Support desk.
                </p>
                <p>{extraText}</p>
                <p>We thank you for your contributions and wish you the best in your future professional endeavors.</p>
              </div>
            )}

            {/* Annexure / Salaries grid for offer */}
            {selectedLetter === 'offer' && (
              <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-lg text-[9px] font-mono space-y-2">
                <span className="font-bold text-slate-900 block border-b pb-1">ANNEXURE-A: COMPENSATION MODEL MATRIX</span>
                <div className="flex justify-between">
                  <span>Monthly Basic Salary:</span>
                  <span>₹{Math.round(Number(salaryCtc)*0.5/12).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>HRA Allowance:</span>
                  <span>₹{Math.round(Number(salaryCtc)*0.25/12).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Special Allowance:</span>
                  <span>₹{Math.round(Number(salaryCtc)*0.15/12).toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t pt-1.5 font-bold">
                  <span>Gross Payout (Per Month):</span>
                  <span>₹{Math.round(Number(salaryCtc)/12).toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* Signature Block */}
            <div className="flex justify-between items-center pt-8 font-semibold">
              <div className="space-y-0.5 text-left">
                <span className="block border-b border-slate-300 w-36 h-8" />
                <span className="text-slate-400 block text-[9px]">Employee Signature</span>
                <span className="text-[9px] text-slate-500">Date: ____/____/2026</span>
              </div>
              <div className="space-y-0.5 text-right">
                <span className="font-bold text-slate-900 block italic text-[10px] bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">Priya Sharma</span>
                <span className="text-slate-400 block text-[9px]">HR Director, {selectedCompany.code}</span>
                <span className="text-[9px] text-slate-500 font-mono">Issued Digitally via Cloud-SSO</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
