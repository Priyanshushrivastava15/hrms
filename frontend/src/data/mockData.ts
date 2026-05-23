export interface Company {
  id: string;
  name: string;
  code: string;
  logo: string;
  accentColor: string;
  legalEntities: LegalEntity[];
}

export interface LegalEntity {
  id: string;
  companyId: string;
  name: string;
  code: string;
  pan: string;
  tan: string;
  pfCode: string;
  esiCode: string;
  address: string;
}

export interface Department {
  id: string;
  companyId: string;
  name: string;
  code: string;
  headId?: string; // HOD Employee ID
}

export interface Designation {
  id: string;
  name: string;
  grade: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  weeklyOff: string; // "Sunday", "Saturday & Sunday"
}

export interface Employee {
  id: string;
  employeeCode: string;
  companyId: string;
  legalEntityId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar: string;
  role: 'Super Admin' | 'HR Admin' | 'Payroll Admin' | 'HOD' | 'Reporting Manager' | 'Employee' | 'Finance Team' | 'IT Admin';
  departmentId: string;
  designationId: string;
  grade: string;
  location: string;
  reportingManagerId: string | null;
  joiningDate: string; // YYYY-MM-DD
  status: 'Active' | 'Onboarding' | 'Probation' | 'Separated';
  pan: string;
  aadhaar: string;
  costCenter: string;
  bankName: string;
  bankAccount: string;
  ifsc: string;
  salary: {
    ctc: number; // Annual
    basic: number;
    hra: number;
    specialAllowance: number;
    otherAllowances: number;
  };
  password?: string;
  mustChangePassword?: boolean;
  onboardingChecklist?: {
    pan: boolean;
    aadhaar: boolean;
    certificates: boolean;
  };
  kycStatus?: 'Verified' | 'Pending' | 'Rejected';
  welcomeEmailSent?: boolean;
  exitClearance?: {
    itApproved: boolean;
    financeApproved: boolean;
    hrApproved: boolean;
    clearedAt?: string;
  };
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  companyId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approverId: string | null;
  approverComments?: string;
  appliedDate: string;
}

export interface LeaveBalance {
  employeeId: string;
  CL: number; // Casual Leave
  SL: number; // Sick Leave
  EL: number; // Earned Leave
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  companyId: string;
  date: string; // YYYY-MM-DD
  clockIn: string | null; // HH:MM
  clockOut: string | null; // HH:MM
  totalHours: number;
  status: 'Present' | 'Absent' | 'WFH' | 'Outdoor Duty' | 'Late' | 'Half Day';
  regularizationRequested: boolean;
  regularizationReason?: string;
  regularizationStatus?: 'Pending' | 'Approved' | 'Rejected';
}

export interface PayrollRun {
  id: string;
  companyId: string;
  month: string; // "May 2026"
  status: 'Draft' | 'Processed' | 'Locked';
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  processedBy: string;
  processedAt: string;
}

export interface Payslip {
  id: string;
  payrollRunId: string;
  employeeId: string;
  companyId: string;
  month: string;
  earnings: {
    basic: number;
    hra: number;
    special: number;
    bonus: number;
  };
  deductions: {
    pf: number;
    esi: number;
    pt: number;
    tds: number;
    leaveDeductions: number;
  };
  netSalary: number;
  status: 'Paid' | 'Held';
}

export interface HelpdeskTicket {
  id: string;
  employeeId: string;
  employeeName: string;
  companyId: string;
  title: string;
  description: string;
  category: 'IT Support' | 'HR Query' | 'Payroll Query' | 'Admin';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  assignedToId?: string; // Employee ID (HR/IT admin)
  createdAt: string;
  chatHistory: {
    senderId: string;
    senderName: string;
    message: string;
    timestamp: string;
  }[];
}

export interface Asset {
  id: string;
  name: string;
  category: 'Laptop' | 'Desktop' | 'Mobile' | 'Monitor' | 'Accessory';
  serialNumber: string;
  status: 'Available' | 'Allocated' | 'Under Repair' | 'Damaged';
  employeeId: string | null;
  allocationDate: string | null;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  employeeName: string;
  employeeRole: string;
  companyId: string;
  module: string;
  action: string;
  ipAddress: string;
}

// SEED DATA CONFIGURATIONS
export const mockCompanies: Company[] = [
  {
    id: 'comp_vortex',
    name: 'Vortex Group Holdings',
    code: 'VGH',
    logo: '🌐',
    accentColor: 'indigo',
    legalEntities: [
      {
        id: 'le_vortex_corp',
        companyId: 'comp_vortex',
        name: 'Vortex Corporation Ltd',
        code: 'VCL',
        pan: 'AAACV1234F',
        tan: 'MUMV09876C',
        pfCode: 'MH/BAN/0012345/000',
        esiCode: '31000123450001001',
        address: 'Vortex Tower, Bandra Kurla Complex, Mumbai, MH - 400051',
      }
    ]
  },
  {
    id: 'comp_nexus',
    name: 'Nexus Tech Solutions',
    code: 'NTS',
    logo: '⚡',
    accentColor: 'emerald',
    legalEntities: [
      {
        id: 'le_nexus_india',
        companyId: 'comp_nexus',
        name: 'Nexus Tech India Pvt Ltd',
        code: 'NTIPL',
        pan: 'AAACN4321A',
        tan: 'BLRN45678B',
        pfCode: 'KN/BLR/0098765/000',
        esiCode: '53000987650001001',
        address: 'Prestige Tech Park, Outer Ring Road, Bengaluru, KN - 560103',
      },
      {
        id: 'le_nexus_us',
        companyId: 'comp_nexus',
        name: 'Nexus Tech US LLC',
        code: 'NTUS',
        pan: 'USA-NEXUS-8',
        tan: 'TAN-NEXUS-9',
        pfCode: 'US-PF-NEXUS',
        esiCode: 'US-ESI-NEXUS',
        address: '100 Pine St, San Francisco, CA - 94111',
      }
    ]
  },
  {
    id: 'comp_aero',
    name: 'Aero Logistics Global',
    code: 'ALG',
    logo: '✈️',
    accentColor: 'amber',
    legalEntities: [
      {
        id: 'le_aero_logistics',
        companyId: 'comp_aero',
        name: 'Aero Logistics Solutions Ltd',
        code: 'ALS',
        pan: 'AAACA7777G',
        tan: 'DELA99999K',
        pfCode: 'DL/DEL/0077777/000',
        esiCode: '11000777770001001',
        address: 'IGI Cargo Complex, New Delhi, DL - 110037',
      }
    ]
  }
];

export const mockDepartments: Department[] = [
  { id: 'dept_hr', companyId: 'comp_vortex', name: 'Human Resources', code: 'HR' },
  { id: 'dept_finance', companyId: 'comp_vortex', name: 'Finance & Accounts', code: 'FIN' },
  { id: 'dept_eng', companyId: 'comp_nexus', name: 'Engineering', code: 'ENG' },
  { id: 'dept_product', companyId: 'comp_nexus', name: 'Product Management', code: 'PM' },
  { id: 'dept_ops', companyId: 'comp_aero', name: 'Logistics Operations', code: 'OPS' },
  { id: 'dept_it', companyId: 'comp_nexus', name: 'Information Technology', code: 'IT' },
];

export const mockDesignations: Designation[] = [
  { id: 'desig_se', name: 'Software Engineer', grade: 'E2' },
  { id: 'desig_sse', name: 'Senior Software Engineer', grade: 'E3' },
  { id: 'desig_pm', name: 'Product Manager', grade: 'E4' },
  { id: 'desig_hod', name: 'Head of Department', grade: 'M6' },
  { id: 'desig_hr_dir', name: 'HR Director', grade: 'M7' },
  { id: 'desig_hr_lead', name: 'Senior HR Associate', grade: 'E4' },
  { id: 'desig_fin_analyst', name: 'Finance Analyst', grade: 'E2' },
  { id: 'desig_fin_dir', name: 'Chief Financial Officer', grade: 'M8' },
  { id: 'desig_ops_coord', name: 'Logistics Coordinator', grade: 'E2' },
  { id: 'desig_ops_lead', name: 'Operations Lead', grade: 'E4' },
  { id: 'desig_it_spec', name: 'IT Support Specialist', grade: 'E2' },
];

export const mockShifts: Shift[] = [
  { id: 'shift_morning', name: 'General Shift', startTime: '09:00', endTime: '18:00', weeklyOff: 'Saturday & Sunday' },
  { id: 'shift_afternoon', name: 'Afternoon Shift', startTime: '14:00', endTime: '22:00', weeklyOff: 'Sunday' },
  { id: 'shift_night', name: 'Night Shift', startTime: '22:00', endTime: '06:00', weeklyOff: 'Sunday' },
];

export const mockEmployees: Employee[] = [
  {
    id: 'emp_super_admin',
    employeeCode: 'VGH001',
    companyId: 'comp_vortex',
    legalEntityId: 'le_vortex_corp',
    firstName: 'Priya',
    lastName: 'Sharma',
    email: 'priya.sharma@vortex.com',
    phone: '+91 98765 43210',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    role: 'Super Admin',
    departmentId: 'dept_hr',
    designationId: 'desig_hr_dir',
    grade: 'M7',
    location: 'Mumbai',
    reportingManagerId: null,
    joiningDate: '2022-01-15',
    status: 'Active',
    pan: 'ABCDE1234F',
    aadhaar: '1234-5678-9012',
    costCenter: 'CC-CORP-01',
    bankName: 'HDFC Bank',
    bankAccount: '50100987654321',
    ifsc: 'HDFC0000001',
    salary: {
      ctc: 2400000,
      basic: 100000,
      hra: 50000,
      specialAllowance: 30000,
      otherAllowances: 20000,
    }
  },
  {
    id: 'emp_hr_admin',
    employeeCode: 'VGH002',
    companyId: 'comp_vortex',
    legalEntityId: 'le_vortex_corp',
    firstName: 'Amit',
    lastName: 'Patel',
    email: 'amit.patel@vortex.com',
    phone: '+91 98765 43211',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    role: 'HR Admin',
    departmentId: 'dept_hr',
    designationId: 'desig_hr_lead',
    grade: 'E4',
    location: 'Mumbai',
    reportingManagerId: 'emp_super_admin',
    joiningDate: '2023-03-10',
    status: 'Active',
    pan: 'BCDEF2345G',
    aadhaar: '2345-6789-0123',
    costCenter: 'CC-CORP-01',
    bankName: 'ICICI Bank',
    bankAccount: '000701987654',
    ifsc: 'ICIC0000007',
    salary: {
      ctc: 1200000,
      basic: 50000,
      hra: 25000,
      specialAllowance: 15000,
      otherAllowances: 10000,
    }
  },
  {
    id: 'emp_nexus_hod',
    employeeCode: 'NTS001',
    companyId: 'comp_nexus',
    legalEntityId: 'le_nexus_india',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    email: 'rajesh.kumar@nexus.com',
    phone: '+91 98765 43212',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    role: 'HOD',
    departmentId: 'dept_eng',
    designationId: 'desig_hod',
    grade: 'M6',
    location: 'Bengaluru',
    reportingManagerId: 'emp_super_admin',
    joiningDate: '2021-06-01',
    status: 'Active',
    pan: 'CDEFG3456H',
    aadhaar: '3456-7890-1234',
    costCenter: 'CC-ENG-BLR',
    bankName: 'SBI Bank',
    bankAccount: '31098765432',
    ifsc: 'SBIN0001234',
    salary: {
      ctc: 3600000,
      basic: 150000,
      hra: 75000,
      specialAllowance: 45000,
      otherAllowances: 30000,
    }
  },
  {
    id: 'emp_nexus_manager',
    employeeCode: 'NTS002',
    companyId: 'comp_nexus',
    legalEntityId: 'le_nexus_india',
    firstName: 'Vikram',
    lastName: 'Rao',
    email: 'vikram.rao@nexus.com',
    phone: '+91 98765 43213',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    role: 'Reporting Manager',
    departmentId: 'dept_eng',
    designationId: 'desig_sse',
    grade: 'E3',
    location: 'Bengaluru',
    reportingManagerId: 'emp_nexus_hod',
    joiningDate: '2023-01-20',
    status: 'Active',
    pan: 'DEFGH4567I',
    aadhaar: '4567-7890-2345',
    costCenter: 'CC-ENG-BLR',
    bankName: 'Axis Bank',
    bankAccount: '9150100987654',
    ifsc: 'UTIB0000015',
    salary: {
      ctc: 1800000,
      basic: 75000,
      hra: 37500,
      specialAllowance: 22500,
      otherAllowances: 15000,
    }
  },
  {
    id: 'emp_nexus_employee',
    employeeCode: 'NTS003',
    companyId: 'comp_nexus',
    legalEntityId: 'le_nexus_india',
    firstName: 'Ananya',
    lastName: 'Sen',
    email: 'ananya.sen@nexus.com',
    phone: '+91 98765 43214',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    role: 'Employee',
    departmentId: 'dept_eng',
    designationId: 'desig_se',
    grade: 'E2',
    location: 'Bengaluru',
    reportingManagerId: 'emp_nexus_manager',
    joiningDate: '2024-05-15',
    status: 'Active',
    pan: 'EFGHI5678J',
    aadhaar: '5678-9012-3456',
    costCenter: 'CC-ENG-BLR',
    bankName: 'HDFC Bank',
    bankAccount: '50100987654388',
    ifsc: 'HDFC0000001',
    salary: {
      ctc: 900000,
      basic: 37500,
      hra: 18750,
      specialAllowance: 11250,
      otherAllowances: 7500,
    }
  },
  {
    id: 'emp_payroll_admin',
    employeeCode: 'VGH003',
    companyId: 'comp_vortex',
    legalEntityId: 'le_vortex_corp',
    firstName: 'Sunita',
    lastName: 'Deshmukh',
    email: 'sunita.d@vortex.com',
    phone: '+91 98765 43215',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    role: 'Payroll Admin',
    departmentId: 'dept_finance',
    designationId: 'desig_fin_analyst',
    grade: 'E2',
    location: 'Mumbai',
    reportingManagerId: 'emp_super_admin',
    joiningDate: '2023-08-01',
    status: 'Active',
    pan: 'FGHIJ6789K',
    aadhaar: '6789-0123-4567',
    costCenter: 'CC-CORP-FIN',
    bankName: 'Kotak Mahindra',
    bankAccount: '123456789012',
    ifsc: 'KKBK0000123',
    salary: {
      ctc: 1000000,
      basic: 41666,
      hra: 20833,
      specialAllowance: 12500,
      otherAllowances: 8333,
    }
  },
  {
    id: 'emp_aero_manager',
    employeeCode: 'ALG001',
    companyId: 'comp_aero',
    legalEntityId: 'le_aero_logistics',
    firstName: 'Manish',
    lastName: 'Singh',
    email: 'manish.singh@aero.com',
    phone: '+91 98765 43216',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    role: 'Reporting Manager',
    departmentId: 'dept_ops',
    designationId: 'desig_ops_lead',
    grade: 'E4',
    location: 'New Delhi',
    reportingManagerId: 'emp_super_admin',
    joiningDate: '2020-10-15',
    status: 'Active',
    pan: 'GHIJK7890L',
    aadhaar: '7890-1234-5678',
    costCenter: 'CC-OPS-DEL',
    bankName: 'PNB Bank',
    bankAccount: '010020300405',
    ifsc: 'PUNB0010020',
    salary: {
      ctc: 1500000,
      basic: 62500,
      hra: 31250,
      specialAllowance: 18750,
      otherAllowances: 12500,
    }
  },
  {
    id: 'emp_aero_employee',
    employeeCode: 'ALG002',
    companyId: 'comp_aero',
    legalEntityId: 'le_aero_logistics',
    firstName: 'Rohan',
    lastName: 'Mehta',
    email: 'rohan.mehta@aero.com',
    phone: '+91 98765 43217',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    role: 'Employee',
    departmentId: 'dept_ops',
    designationId: 'desig_ops_coord',
    grade: 'E2',
    location: 'New Delhi',
    reportingManagerId: 'emp_aero_manager',
    joiningDate: '2024-02-01',
    status: 'Active',
    pan: 'HIJKL8901M',
    aadhaar: '8901-2345-6789',
    costCenter: 'CC-OPS-DEL',
    bankName: 'ICICI Bank',
    bankAccount: '000701987699',
    ifsc: 'ICIC0000007',
    salary: {
      ctc: 800000,
      basic: 33333,
      hra: 16666,
      specialAllowance: 10000,
      otherAllowances: 6667,
    }
  },
  {
    id: 'emp_it_admin',
    employeeCode: 'NTS004',
    companyId: 'comp_nexus',
    legalEntityId: 'le_nexus_india',
    firstName: 'Karan',
    lastName: 'Malhotra',
    email: 'karan.m@nexus.com',
    phone: '+91 98765 43218',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    role: 'IT Admin',
    departmentId: 'dept_it',
    designationId: 'desig_it_spec',
    grade: 'E2',
    location: 'Bengaluru',
    reportingManagerId: 'emp_super_admin',
    joiningDate: '2023-11-01',
    status: 'Active',
    pan: 'IJKLM9012N',
    aadhaar: '9012-3456-7890',
    costCenter: 'CC-IT-CORP',
    bankName: 'HDFC Bank',
    bankAccount: '50100987654399',
    ifsc: 'HDFC0000001',
    salary: {
      ctc: 750000,
      basic: 31250,
      hra: 15625,
      specialAllowance: 9375,
      otherAllowances: 6250,
    }
  },
  {
    id: 'emp_onboarding_new',
    employeeCode: 'NTS099',
    companyId: 'comp_nexus',
    legalEntityId: 'le_nexus_india',
    firstName: 'Sneha',
    lastName: 'Reddy',
    email: 'sneha.reddy@nexus.com',
    phone: '+91 98765 43219',
    avatar: 'https://images.unsplash.com/photo-1548142813-c348350df52b?w=150',
    role: 'Employee',
    departmentId: 'dept_eng',
    designationId: 'desig_se',
    grade: 'E2',
    location: 'Bengaluru',
    reportingManagerId: 'emp_nexus_manager',
    joiningDate: '2026-06-01', // Future date - Onboarding stage
    status: 'Onboarding',
    pan: 'JKLMN0123O',
    aadhaar: '0123-4567-8901',
    costCenter: 'CC-ENG-BLR',
    bankName: 'SBI Bank',
    bankAccount: '31098765499',
    ifsc: 'SBIN0001234',
    salary: {
      ctc: 850000,
      basic: 35416,
      hra: 17708,
      specialAllowance: 10625,
      otherAllowances: 7083,
    },
    onboardingChecklist: { pan: true, aadhaar: false, certificates: true },
    kycStatus: 'Pending',
    welcomeEmailSent: false,
  },
  {
    id: 'emp_separated_candidate',
    employeeCode: 'VGH099',
    companyId: 'comp_vortex',
    legalEntityId: 'le_vortex_corp',
    firstName: 'Kiran',
    lastName: 'Verma',
    email: 'kiran.verma@vortex.com',
    phone: '+91 98765 43220',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    role: 'Employee',
    departmentId: 'dept_eng',
    designationId: 'desig_se',
    grade: 'E2',
    location: 'Mumbai',
    reportingManagerId: 'emp_super_admin',
    joiningDate: '2022-04-15',
    status: 'Separated',
    pan: 'KLMNO2345P',
    aadhaar: '2345-6789-0124',
    costCenter: 'CC-ENG-MUM',
    bankName: 'ICICI Bank',
    bankAccount: '000701987688',
    ifsc: 'ICIC0000007',
    salary: {
      ctc: 720000,
      basic: 30000,
      hra: 15000,
      specialAllowance: 9000,
      otherAllowances: 6000,
    },
    exitClearance: {
      itApproved: false,
      financeApproved: false,
      hrApproved: false
    }
  }
];

export const initialLeaveBalances: LeaveBalance[] = [
  { employeeId: 'emp_super_admin', CL: 8, SL: 7, EL: 12 },
  { employeeId: 'emp_hr_admin', CL: 6, SL: 5, EL: 15 },
  { employeeId: 'emp_nexus_hod', CL: 7, SL: 6, EL: 18 },
  { employeeId: 'emp_nexus_manager', CL: 5, SL: 5, EL: 10 },
  { employeeId: 'emp_nexus_employee', CL: 4, SL: 3, EL: 8 },
  { employeeId: 'emp_payroll_admin', CL: 6, SL: 4, EL: 14 },
  { employeeId: 'emp_aero_manager', CL: 7, SL: 5, EL: 16 },
  { employeeId: 'emp_aero_employee', CL: 5, SL: 4, EL: 9 },
  { employeeId: 'emp_it_admin', CL: 6, SL: 5, EL: 11 },
];

export const initialLeaveRequests: LeaveRequest[] = [
  {
    id: 'leave_001',
    employeeId: 'emp_nexus_employee',
    employeeName: 'Ananya Sen',
    companyId: 'comp_nexus',
    leaveType: 'CL',
    startDate: '2026-05-25',
    endDate: '2026-05-26',
    days: 2,
    reason: 'Family function at hometown',
    status: 'Pending',
    approverId: 'emp_nexus_manager',
    appliedDate: '2026-05-22',
  },
  {
    id: 'leave_002',
    employeeId: 'emp_aero_employee',
    employeeName: 'Rohan Mehta',
    companyId: 'comp_aero',
    leaveType: 'SL',
    startDate: '2026-05-18',
    endDate: '2026-05-19',
    days: 2,
    reason: 'Recovering from viral fever',
    status: 'Approved',
    approverId: 'emp_aero_manager',
    approverComments: 'Approved, get well soon.',
    appliedDate: '2026-05-18',
  },
  {
    id: 'leave_003',
    employeeId: 'emp_nexus_manager',
    employeeName: 'Vikram Rao',
    companyId: 'comp_nexus',
    leaveType: 'EL',
    startDate: '2026-06-10',
    endDate: '2026-06-15',
    days: 5,
    reason: 'Personal travel plans',
    status: 'Pending',
    approverId: 'emp_nexus_hod',
    appliedDate: '2026-05-20',
  }
];

export const initialAttendanceRecords: AttendanceRecord[] = [
  // emp_nexus_employee records for May
  { id: 'att_101', employeeId: 'emp_nexus_employee', companyId: 'comp_nexus', date: '2026-05-18', clockIn: '09:05', clockOut: '18:10', totalHours: 9.08, status: 'Present', regularizationRequested: false },
  { id: 'att_102', employeeId: 'emp_nexus_employee', companyId: 'comp_nexus', date: '2026-05-19', clockIn: '08:55', clockOut: '18:00', totalHours: 9.08, status: 'Present', regularizationRequested: false },
  { id: 'att_103', employeeId: 'emp_nexus_employee', companyId: 'comp_nexus', date: '2026-05-20', clockIn: '09:35', clockOut: '18:05', totalHours: 8.5, status: 'Late', regularizationRequested: true, regularizationReason: 'Traffic jam at ORR flyover', regularizationStatus: 'Pending' },
  { id: 'att_104', employeeId: 'emp_nexus_employee', companyId: 'comp_nexus', date: '2026-05-21', clockIn: '09:00', clockOut: '18:00', totalHours: 9.0, status: 'WFH', regularizationRequested: false },
  { id: 'att_105', employeeId: 'emp_nexus_employee', companyId: 'comp_nexus', date: '2026-05-22', clockIn: null, clockOut: null, totalHours: 0, status: 'Absent', regularizationRequested: false },

  // emp_aero_employee records
  { id: 'att_201', employeeId: 'emp_aero_employee', companyId: 'comp_aero', date: '2026-05-18', clockIn: null, clockOut: null, totalHours: 0, status: 'Absent', regularizationRequested: false }, // Covered by SL approval
  { id: 'att_202', employeeId: 'emp_aero_employee', companyId: 'comp_aero', date: '2026-05-19', clockIn: null, clockOut: null, totalHours: 0, status: 'Absent', regularizationRequested: false }, // Covered by SL approval
  { id: 'att_203', employeeId: 'emp_aero_employee', companyId: 'comp_aero', date: '2026-05-20', clockIn: '09:00', clockOut: '17:30', totalHours: 8.5, status: 'Present', regularizationRequested: false },
  { id: 'att_204', employeeId: 'emp_aero_employee', companyId: 'comp_aero', date: '2026-05-21', clockIn: '08:45', clockOut: '18:15', totalHours: 9.5, status: 'Present', regularizationRequested: false },
  { id: 'att_205', employeeId: 'emp_aero_employee', companyId: 'comp_aero', date: '2026-05-22', clockIn: '09:00', clockOut: '18:00', totalHours: 9.0, status: 'Outdoor Duty', regularizationRequested: false },
];

export const initialAssets: Asset[] = [
  { id: 'asset_001', name: 'MacBook Pro 16"', category: 'Laptop', serialNumber: 'MBP16-2023-XYZ', status: 'Allocated', employeeId: 'emp_super_admin', allocationDate: '2022-01-16' },
  { id: 'asset_002', name: 'Dell Latitude 5420', category: 'Laptop', serialNumber: 'DELL-LAT-9876', status: 'Allocated', employeeId: 'emp_nexus_employee', allocationDate: '2024-05-16' },
  { id: 'asset_003', name: 'iPhone 15 Pro', category: 'Mobile', serialNumber: 'IPHONE15-AABB', status: 'Allocated', employeeId: 'emp_hr_admin', allocationDate: '2023-04-01' },
  { id: 'asset_004', name: 'Dell 27" 4K Monitor', category: 'Monitor', serialNumber: 'DELL-MON-4K-11', status: 'Available', employeeId: null, allocationDate: null },
  { id: 'asset_005', name: 'Lenovo ThinkPad X1', category: 'Laptop', serialNumber: 'TPAD-X1-CARBON', status: 'Under Repair', employeeId: null, allocationDate: null },
];

export const initialHelpdeskTickets: HelpdeskTicket[] = [
  {
    id: 'tkt_001',
    employeeId: 'emp_nexus_employee',
    employeeName: 'Ananya Sen',
    companyId: 'comp_nexus',
    title: 'Laptop overheating and battery draining',
    description: 'My allocated Dell Latitude laptop is heating up heavily when running VS Code and docker. The battery drains from 100% to 10% in less than 45 minutes.',
    category: 'IT Support',
    priority: 'High',
    status: 'In Progress',
    assignedToId: 'emp_it_admin',
    createdAt: '2026-05-20T10:30:00Z',
    chatHistory: [
      { senderId: 'emp_nexus_employee', senderName: 'Ananya Sen', message: 'Hi support, please look into this. I am unable to work effectively due to laptop shutdown.', timestamp: '2026-05-20T10:30:00Z' },
      { senderId: 'emp_it_admin', senderName: 'Karan Malhotra', message: 'Hello Ananya. I have received your request. Please bring your laptop to the IT bay in the 4th floor tomorrow at 11 AM so we can run cleanups and check the thermal paste.', timestamp: '2026-05-20T14:45:00Z' },
    ]
  },
  {
    id: 'tkt_002',
    employeeId: 'emp_aero_employee',
    employeeName: 'Rohan Mehta',
    companyId: 'comp_aero',
    title: 'Deduction query in April Payslip',
    description: 'My April payslip shows an extra leave deduction of 2 days, but all my leaves were approved. Please verify and initiate reimbursement.',
    category: 'Payroll Query',
    priority: 'Medium',
    status: 'Open',
    createdAt: '2026-05-21T09:15:00Z',
    chatHistory: [
      { senderId: 'emp_aero_employee', senderName: 'Rohan Mehta', message: 'Hi HR, my shift records were not parsed correctly for April 12th & 13th leading to an LOP. I had regularization approved already.', timestamp: '2026-05-21T09:15:00Z' }
    ]
  }
];

export const initialAuditLogs: AuditLog[] = [
  { id: 'log_001', timestamp: '2026-05-22T21:40:00Z', employeeName: 'Priya Sharma', employeeRole: 'Super Admin', companyId: 'comp_vortex', module: 'Authentication', action: 'User successfully logged in with two-factor authorization.', ipAddress: '192.168.1.5' },
  { id: 'log_002', timestamp: '2026-05-22T20:15:00Z', employeeName: 'Amit Patel', employeeRole: 'HR Admin', companyId: 'comp_vortex', module: 'Onboarding', action: 'Initiated digital onboarding checklist for new hire Sneha Reddy (NTS099).', ipAddress: '192.168.1.12' },
  { id: 'log_003', timestamp: '2026-05-22T19:30:00Z', employeeName: 'Sunita Deshmukh', employeeRole: 'Payroll Admin', companyId: 'comp_vortex', module: 'Payroll', action: 'Generated draft payroll runs and components calculations for May 2026.', ipAddress: '192.168.1.20' },
  { id: 'log_004', timestamp: '2026-05-22T18:00:00Z', employeeName: 'Vikram Rao', employeeRole: 'Reporting Manager', companyId: 'comp_nexus', module: 'Workflows', action: 'Approved Leave Request (leave_002) for Rohan Mehta.', ipAddress: '192.168.2.14' },
];

export const initialHRConfig = {
  probationMonths: 6,
  minWageDaily: 450,
  sandwichRule: true,
  carryForwardMax: 10,
  lopCutoffDate: 25,
};
