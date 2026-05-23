import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend-only environment variables from server/.env
// Frontend variables (VITE_*) live in the root .env and are bundled by Vite
dotenv.config({ path: path.resolve(__dirname, '.env') });

import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import cookieParser from 'cookie-parser';

// Import authentication middleware and routes
import { authenticate, authorize } from './auth/middleware.js';
import authRoutes from './auth/routes.js';
import db from './db/index.js';

// Auto-initialize PostgreSQL Database schema
await db.initDb();


// Generic DB fetch helper
export const dbFetchAll = async (table, seed = []) => {
  try {
    const rows = await db.getAll(table);
    if (rows.length === 0 && seed.length > 0) {
      // Format seed to { id, data } rows
      const formattedSeed = seed.map(item => {
        const id = item.id || item.employeeId || item.serialNumber || `seed_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        return { id, data: JSON.stringify(item) };
      });
      await db.bulkInsert(table, formattedSeed);
      return seed;
    }
    return rows.map(r => {
      if (typeof r.data === 'string') {
        try {
          return JSON.parse(r.data);
        } catch (e) {
          return r.data;
        }
      }
      return r.data || r;
    });
  } catch (err) {
    console.error(`Error in dbFetchAll for table ${table}:`, err);
    throw err;
  }
};

// Generic DB replace helper (clear and bulk insert)
export const dbReplaceAll = async (table, data) => {
  await db.clearTable(table);
  if (Array.isArray(data) && data.length > 0) {
    const formattedData = data.map(item => {
      // If item has a data property (it might be in { id, data } format or wrapped)
      if (item && item.data !== undefined) {
        const rawObj = typeof item.data === 'string' ? JSON.parse(item.data) : item.data;
        const id = item.id || (rawObj && (rawObj.id || rawObj.employeeId || rawObj.serialNumber)) || `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        return {
          id: id,
          data: JSON.stringify(rawObj)
        };
      }
      // Otherwise, it is a raw data item
      const id = item.id || item.employeeId || item.serialNumber || `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      return { id, data: JSON.stringify(item) };
    });
    await db.bulkInsert(table, formattedData);
  }
};


// Standard Seed Data templates
const seedEmployees = [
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
    salary: { ctc: 2400000, basic: 100000, hra: 50000, specialAllowance: 30000, otherAllowances: 20000 }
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
    salary: { ctc: 1200000, basic: 50000, hra: 25000, specialAllowance: 15000, otherAllowances: 10000 }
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
    salary: { ctc: 3600000, basic: 150000, hra: 75000, specialAllowance: 45000, otherAllowances: 30000 }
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
    salary: { ctc: 1800000, basic: 75000, hra: 37500, specialAllowance: 22500, otherAllowances: 15000 }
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
    salary: { ctc: 900000, basic: 37500, hra: 18750, specialAllowance: 11250, otherAllowances: 7500 }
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
    salary: { ctc: 1000000, basic: 41666, hra: 20833, specialAllowance: 12500, otherAllowances: 8333 }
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
    salary: { ctc: 750000, basic: 31250, hra: 15625, specialAllowance: 9375, otherAllowances: 6250 }
  }
];

const seedLeaveBalances = [
  { employeeId: 'emp_super_admin', CL: 12, SL: 8, EL: 15 },
  { employeeId: 'emp_hr_admin', CL: 10, SL: 7, EL: 12 },
  { employeeId: 'emp_nexus_hod', CL: 15, SL: 10, EL: 20 },
  { employeeId: 'emp_nexus_manager', CL: 12, SL: 8, EL: 15 },
  { employeeId: 'emp_nexus_employee', CL: 8, SL: 6, EL: 10 },
  { employeeId: 'emp_payroll_admin', CL: 11, SL: 7, EL: 14 },
  { employeeId: 'emp_it_admin', CL: 10, SL: 8, EL: 12 }
];

const seedAssets = [
  { id: 'asset_001', name: 'MacBook Pro 16"', category: 'Laptop', serialNumber: 'C02F2345Q05D', status: 'Allocated', employeeId: 'emp_nexus_hod', allocationDate: '2021-06-05' },
  { id: 'asset_002', name: 'Dell UltraSharp 27"', category: 'Monitor', serialNumber: 'CN-0P876Y-7444', status: 'Allocated', employeeId: 'emp_nexus_employee', allocationDate: '2024-05-16' },
  { id: 'asset_003', name: 'iPhone 15 Pro', category: 'Mobile', serialNumber: 'G6TWXYZ9012G', status: 'Available', employeeId: null, allocationDate: null },
  { id: 'asset_004', name: 'Lenovo ThinkPad T14', category: 'Laptop', serialNumber: 'PF-3ABCDE', status: 'Available', employeeId: null, allocationDate: null }
];

const seedTickets = [
  {
    id: 'tkt_001',
    employeeId: 'emp_nexus_employee',
    employeeName: 'Ananya Sen',
    companyId: 'comp_nexus',
    title: 'Software Installation Request',
    description: 'Need Docker and IntelliJ IDEA installed on my allocated MacBook.',
    category: 'IT Support',
    priority: 'Medium',
    status: 'In Progress',
    assignedToId: 'emp_it_admin',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    chatHistory: [
      { senderId: 'emp_nexus_employee', senderName: 'Ananya Sen', message: 'Need Docker and IntelliJ IDEA installed on my allocated MacBook.', timestamp: new Date(Date.now() - 86400000 * 3).toISOString() },
      { senderId: 'emp_it_admin', senderName: 'Karan Malhotra', message: 'Sure Ananya, let me connect remotely to assist you today.', timestamp: new Date(Date.now() - 86400000 * 2.5).toISOString() }
    ]
  }
];

// Helper database engine for persistent JSON file management
// Deprecated safeRead – replaced by dbFetchAll
// Deprecated safeWrite – replaced by dbReplaceAll
// ----------------------------------------------------
// 1. Employee Microservice - Port 5001
// ----------------------------------------------------
const appEmployee = express();
appEmployee.use(cors());
appEmployee.use(cookieParser());
appEmployee.use(express.json());
appEmployee.use('/auth', authRoutes);
appEmployee.use(authenticate);

appEmployee.get('/api/employees', async (req, res) => {
  try {
    const employees = await dbFetchAll('employees', seedEmployees);
    // Enforce multi-company tenant isolation
    if (req.user && req.user.companyId !== '*') {
      return res.json(employees.filter(e => e.companyId === req.user.companyId));
    }
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appEmployee.post('/api/employees', async (req, res) => {
  try {
    const newEmp = req.body;
    
    // Fetch all employees to calculate count and generate employee code
    const employees = await dbFetchAll('employees', seedEmployees);
    
    const companyId = newEmp.companyId || 'comp_nexus';
    const companyEmployees = employees.filter(e => e.companyId === companyId);
    const count = companyEmployees.length + 1;
    
    const companyCodes = {
      'comp_vortex': 'VGH',
      'comp_nexus': 'NTS'
    };
    const companyCode = companyCodes[companyId] || 'EMP';
    const employeeCode = `${companyCode}${String(count).padStart(3, '0')}`;
    const id = `emp_${Date.now()}`;
    
    // Generate default password hash from the 10-digit phone number
    const cleanPhone = (phoneStr) => {
      if (!phoneStr) return '';
      const digits = phoneStr.replace(/\D/g, '');
      return digits.slice(-10);
    };
    const defaultPassword = cleanPhone(newEmp.phone) || '9999988888';
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(defaultPassword, saltRounds);

    const createdEmp = {
      ...newEmp,
      id,
      employeeCode,
      status: newEmp.status || 'Active',
      passwordHash,
      mustChangePassword: true
    };
    
    // Insert new employee
    await dbReplaceAll('employees', [...employees, createdEmp]);
    
    // Seed default leave balance
    const balances = await dbFetchAll('leave_balances', seedLeaveBalances);
    balances.push({ employeeId: id, CL: 12, SL: 8, EL: 12 });
    await dbReplaceAll('leave_balances', balances);
    
    res.status(200).json(createdEmp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appEmployee.put('/api/employees/:id', async (req, res) => {
  try {
    const employees = await dbFetchAll('employees', seedEmployees);
    const id = req.params.id;
    const updatedEmp = req.body;
    
    const idx = employees.findIndex(e => e.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Employee not found' });
    
    employees[idx] = { ...employees[idx], ...updatedEmp };
    // For simplicity, replace entire employees table with updated list
    await dbReplaceAll('employees', employees);
    res.status(200).json(employees[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appEmployee.listen(5001, () => console.log('🚀 Employee Microservice running on Port 5001'));

// ----------------------------------------------------
// 2. Leave & Attendance Microservice - Port 5002
// ----------------------------------------------------
const appLeave = express();
appLeave.use(cors());
appLeave.use(cookieParser());
appLeave.use(express.json());
appLeave.use(authenticate);

appLeave.get('/api/leave-requests', async (req, res) => {
  try {
    const data = await dbFetchAll('leave_requests');
    if (req.user && req.user.companyId !== '*') {
      const employees = await dbFetchAll('employees', seedEmployees);
      const companyEmpIds = new Set(employees.filter(e => e.companyId === req.user.companyId).map(e => e.id));
      return res.json(data.filter(r => companyEmpIds.has(r.employeeId)));
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.get('/api/leave-balances', async (req, res) => {
  try {
    const balances = await dbFetchAll('leave_balances', seedLeaveBalances);
    if (req.user && req.user.companyId !== '*') {
      const employees = await dbFetchAll('employees', seedEmployees);
      const companyEmpIds = new Set(employees.filter(e => e.companyId === req.user.companyId).map(e => e.id));
      return res.json(balances.filter(b => companyEmpIds.has(b.employeeId)));
    }
    res.json(balances);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.get('/api/attendance', async (req, res) => {
  try {
    const data = await dbFetchAll('attendance', []);
    if (req.user && req.user.companyId !== '*') {
      return res.json(data.filter(a => a.companyId === req.user.companyId));
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.post('/api/leave-requests', async (req, res) => {
  try {
    const newReq = req.body;
    newReq.id = `leave_${Date.now()}`;
    newReq.status = 'Pending';
    newReq.appliedDate = new Date().toISOString().split('T')[0];
    newReq.approverId = newReq.reportingManagerId || 'emp_super_admin';
    await db.bulkInsert('leave_requests', [{ id: newReq.id, data: newReq }]);
    res.status(201).json(newReq);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.post('/api/leave-requests/:id/approve', async (req, res) => {
  try {
    const requests = await dbFetchAll('leave_requests');
    const balances = await dbFetchAll('leave_balances', seedLeaveBalances);
    const attendance = await dbFetchAll('attendance');
    
    const id = req.params.id;
    const { comment } = req.body;
    
    const reqIdx = requests.findIndex(r => r.id === id);
    if (reqIdx === -1) return res.status(404).json({ error: 'Leave request not found' });
    
    const request = requests[reqIdx];
    request.status = 'Approved';
    request.approverComments = comment;

    // Deduct leave balance
    const balIdx = balances.findIndex(b => b.employeeId === request.employeeId);
    if (balIdx !== -1) {
      const type = request.leaveType; // e.g. "CL", "SL", "EL"
      if (balances[balIdx][type] !== undefined) {
        balances[balIdx][type] = Math.max(0, balances[balIdx][type] - request.days);
      }
    }
    await dbReplaceAll('leave_balances', balances.map(b => ({ id: b.id, data: b })));

    // Sync WFH/Present records to attendance for date range
    const start = new Date(request.startDate);
    const end = new Date(request.endDate);
    const dateStrings = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dateStrings.push(d.toISOString().split('T')[0]);
    }

    dateStrings.forEach(dStr => {
      const attIdx = attendance.findIndex(a => a.employeeId === request.employeeId && a.date === dStr);
      if (attIdx !== -1) {
        attendance[attIdx] = {
          ...attendance[attIdx],
          status: 'Present',
          clockIn: '09:00',
          clockOut: '18:00',
          totalHours: 9.0
        };
      } else {
        attendance.push({
          id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          employeeId: request.employeeId,
          companyId: request.companyId,
          date: dStr,
          clockIn: '09:00',
          clockOut: '18:00',
          totalHours: 9.0,
          status: 'WFH',
          regularizationRequested: false
        });
      }
    });

    await dbReplaceAll('leave_requests', requests.map(r => ({ id: r.id, data: r })));
    await dbReplaceAll('attendance', attendance.map(a => ({ id: a.id, data: a })));

    res.status(200).json({ message: 'Data saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.post('/api/leave-requests/:id/reject', async (req, res) => {
  try {
    const requests = await dbFetchAll('leave_requests', []);
    const id = req.params.id;
    const { comment } = req.body;

    const idx = requests.findIndex(r => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Leave request not found' });

    requests[idx].status = 'Rejected';
    requests[idx].approverComments = comment;
    
    await dbReplaceAll('leave_requests', requests.map(r => ({ id: r.id, data: r })));
    res.json(requests[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.post('/api/attendance/:id/regularize', async (req, res) => {
  try {
    const attendance = await dbFetchAll('attendance', []);
    const id = req.params.id;
    const { reason } = req.body;

    const idx = attendance.findIndex(a => a.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Record not found' });

    attendance[idx].regularizationRequested = true;
    attendance[idx].regularizationReason = reason;
    attendance[idx].regularizationStatus = 'Pending';

    await dbReplaceAll('attendance', attendance.map(a => ({ id: a.id, data: a })));
    res.json(attendance[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.post('/api/attendance/:id/approve-regularization', async (req, res) => {
  try {
    const attendance = await dbFetchAll('attendance', []);
    const id = req.params.id;

    const idx = attendance.findIndex(a => a.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Record not found' });

    attendance[idx].status = 'Present';
    attendance[idx].clockIn = '09:00';
    attendance[idx].clockOut = '18:00';
    attendance[idx].totalHours = 9.0;
    attendance[idx].regularizationStatus = 'Approved';

    await dbReplaceAll('attendance', attendance.map(a => ({ id: a.id, data: a })));
    res.json(attendance[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.post('/api/attendance/:id/reject-regularization', async (req, res) => {
  try {
    const attendance = await dbFetchAll('attendance', []);
    const id = req.params.id;

    const idx = attendance.findIndex(a => a.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Record not found' });

    attendance[idx].regularizationStatus = 'Rejected';

    await dbReplaceAll('attendance', attendance.map(a => ({ id: a.id, data: a })));
    res.json(attendance[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.post('/api/attendance/clock', async (req, res) => {
  try {
    const attendance = await dbFetchAll('attendance', []);
    const { employeeId, companyId, clockType } = req.body;
    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toTimeString().split(' ')[0].substring(0, 5);

    if (clockType === 'in') {
      const newRec = {
        id: `att_${Date.now()}`,
        employeeId,
        companyId,
        date: today,
        clockIn: time,
        clockOut: null,
        totalHours: 0,
        status: 'Present',
        regularizationRequested: false
      };
      attendance.unshift(newRec);
      await dbReplaceAll('attendance', attendance.map(a => ({ id: a.id, data: a })));
      res.json(attendance);
    } else {
      const idx = attendance.findIndex(r => r.employeeId === employeeId && r.date === today);
      if (idx !== -1) {
        const inTime = attendance[idx].clockIn || '09:00';
        const [inH, inM] = inTime.split(':').map(Number);
        const [outH, outM] = time.split(':').map(Number);
        const diffHours = (outH * 60 + outM - (inH * 60 + inM)) / 60;
        
        attendance[idx].clockOut = time;
        attendance[idx].totalHours = Math.round(diffHours * 100) / 100;
        attendance[idx].status = diffHours >= 8.5 ? 'Present' : 'Half Day';
      }
      await dbReplaceAll('attendance', attendance.map(a => ({ id: a.id, data: a })));
      res.json(attendance);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appLeave.listen(5002, () => console.log('🚀 Leave & Attendance Microservice running on Port 5002'));

// ----------------------------------------------------
// 3. Payroll Microservice - Port 5003
// ----------------------------------------------------
const appPayroll = express();
appPayroll.use(cors());
appPayroll.use(cookieParser());
appPayroll.use(express.json());
appPayroll.use(authenticate);

appPayroll.get('/api/payroll-runs', async (req, res) => {
  try {
    const data = await dbFetchAll('payroll_runs');
    if (req.user && req.user.companyId !== '*') {
      return res.json(data.filter(r => r.companyId === req.user.companyId));
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appPayroll.get('/api/payslips', async (req, res) => {
  try {
    const data = await dbFetchAll('payslips');
    if (req.user && req.user.companyId !== '*') {
      return res.json(data.filter(s => s.companyId === req.user.companyId));
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appPayroll.post('/api/payroll-runs', async (req, res) => {
  try {
    const { companyId, month, processedBy } = req.body;
    
    // Read employees & attendance logs from disk to calculate dynamically
    const allEmployees = await dbFetchAll('employees', seedEmployees);
    const attendanceRecords = await dbFetchAll('attendance');

    const companyEmployees = allEmployees.filter(e => e.companyId === companyId && e.status !== 'Separated');
    
    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;

    const runId = `pr_${Date.now()}`;
    const newPayslips = [];

    companyEmployees.forEach(emp => {
      const basic = emp.salary?.basic || 30000;
      const hra = emp.salary?.hra || 15000;
      const special = emp.salary?.specialAllowance || 10000;
      const other = emp.salary?.otherAllowances || 5000;
      const gross = basic + hra + special + other;

      // Calculate unapproved absents for simulated Loss Of Pay (LOP)
      // Month format: "May 2026", date format in records: "2026-05-22"
      const parts = month.split(' '); // ["May", "2026"]
      const monthMap = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
      const monthStr = `${parts[1] || '2026'}-${monthMap[parts[0]?.substring(0, 3)] || '05'}`;

      const absents = attendanceRecords.filter(
        a => a.employeeId === emp.id && a.status === 'Absent' && a.date.includes(monthStr)
      ).length;
      const perDaySalary = gross / 30;
      const leaveDeductions = Math.round(absents * perDaySalary);

      const pf = Math.round(basic * 0.12);
      const esi = gross <= 21000 ? Math.round(gross * 0.0075) : 0;
      const pt = gross >= 15000 ? 200 : 0;
      
      let tds = 0;
      if (gross > 150000) tds = Math.round(gross * 0.2);
      else if (gross > 50000) tds = Math.round(gross * 0.1);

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

    const newRun = {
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

    const currentRuns = await dbFetchAll('payroll_runs');
    currentRuns.unshift(newRun);
    await dbReplaceAll('payroll_runs', currentRuns.map(r => ({ id: r.id, data: r })));

    const currentSlips = await dbFetchAll('payslips');
    await dbReplaceAll('payslips', [...newPayslips, ...currentSlips].map(s => ({ id: s.id, data: s })));

    res.status(201).json({ run: newRun, slips: newPayslips });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appPayroll.post('/api/payroll-runs/:id/lock', async (req, res) => {
  try {
    const runs = await dbFetchAll('payroll_runs', []);
    const id = req.params.id;

    const idx = runs.findIndex(r => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Payroll run not found' });

    runs[idx].status = 'Locked';
    await dbReplaceAll('payroll_runs', runs.map(r => ({ id: r.id, data: r })));
    res.json(runs[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appPayroll.listen(5003, () => console.log('🚀 Payroll Microservice running on Port 5003'));

// ----------------------------------------------------
// 4. IT/Helpdesk Support Microservice - Port 5004
// ----------------------------------------------------
const appHelpdesk = express();
appHelpdesk.use(cors());
appHelpdesk.use(cookieParser());
appHelpdesk.use(express.json());
appHelpdesk.use(authenticate);

appHelpdesk.get('/api/tickets', async (req, res) => {
  try {
    const data = await dbFetchAll('tickets', seedTickets);
    if (req.user && req.user.companyId !== '*') {
      return res.json(data.filter(t => t.companyId === req.user.companyId));
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appHelpdesk.post('/api/tickets', async (req, res) => {
  try {
    const newTicket = req.body;
    newTicket.id = `tkt_${Date.now()}`;
    newTicket.status = 'Open';
    newTicket.createdAt = new Date().toISOString();
    await db.bulkInsert('tickets', [{ id: newTicket.id, data: newTicket }]);
    res.status(201).json(newTicket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appHelpdesk.post('/api/tickets/:id/messages', async (req, res) => {
  try {
    const tickets = await dbFetchAll('tickets', seedTickets);
    const id = req.params.id;
    const { senderId, senderName, message, senderRole } = req.body;

    const idx = tickets.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Ticket not found' });

    const isSupportAgent = senderRole === 'IT Admin' || senderRole === 'HR Admin';
    const newStatus = isSupportAgent ? 'In Progress' : tickets[idx].status;
    const assignedToId = tickets[idx].assignedToId || (isSupportAgent ? senderId : undefined);

    tickets[idx].status = newStatus;
    if (assignedToId) tickets[idx].assignedToId = assignedToId;
    tickets[idx].chatHistory.push({
      senderId,
      senderName,
      message,
      timestamp: new Date().toISOString()
    });

    await dbReplaceAll('tickets', tickets.map(t => ({ id: t.id, data: t })));
    res.json(tickets[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appHelpdesk.post('/api/tickets/:id/status', async (req, res) => {
  try {
    const tickets = await dbFetchAll('tickets', seedTickets);
    const id = req.params.id;
    const { status } = req.body;

    const idx = tickets.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Ticket not found' });

    tickets[idx].status = status;
    await dbReplaceAll('tickets', tickets.map(t => ({ id: t.id, data: t })));
    res.json(tickets[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appHelpdesk.put('/api/tickets/:id/assign', async (req, res) => {
  try {
    const tickets = await dbFetchAll('tickets', seedTickets);
    const id = req.params.id;
    const { agentId } = req.body;

    const idx = tickets.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Ticket not found' });

    tickets[idx].assignedToId = agentId;
    tickets[idx].status = 'In Progress';
    await dbReplaceAll('tickets', tickets.map(t => ({ id: t.id, data: t })));
    res.json(tickets[idx]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appHelpdesk.listen(5004, () => console.log('🚀 IT/Helpdesk Microservice running on Port 5004'));

// ----------------------------------------------------
// 5. Asset Management Microservice - Port 5005
// ----------------------------------------------------
const appAsset = express();
appAsset.use(cors());
appAsset.use(cookieParser());
appAsset.use(express.json());
appAsset.use(authenticate);

appAsset.get('/api/assets', async (req, res) => {
  try {
    const assets = await dbFetchAll('assets', seedAssets);
    if (req.user && req.user.companyId !== '*') {
      const employees = await dbFetchAll('employees', seedEmployees);
      const companyEmpIds = new Set(employees.filter(e => e.companyId === req.user.companyId).map(e => e.id));
      return res.json(assets.filter(a => !a.employeeId || companyEmpIds.has(a.employeeId)));
    }
    res.json(assets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appAsset.post('/api/assets', async (req, res) => {
  try {
    const assets = await dbFetchAll('assets', seedAssets);
    const { name, category, serialNumber, status } = req.body;
    const existing = assets.find(a => a.serialNumber === serialNumber);
    if (existing) return res.status(409).json({ error: 'Asset with this serial number already exists' });
    const newAsset = {
      id: `asset_${Date.now()}`,
      name,
      category,
      serialNumber,
      status: status || 'Available',
      employeeId: null,
      allocationDate: null
    };
    await dbReplaceAll('assets', [...assets, newAsset].map(a => ({ id: a.id, data: a })));
    res.status(201).json(newAsset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appAsset.post('/api/assets/:id/allocate', async (req, res) => {
  try {
    const assets = await dbFetchAll('assets', seedAssets);
    const id = req.params.id;
    const { employeeId } = req.body;

    const idx = assets.findIndex(a => a.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Asset not found' });

    assets[idx].status = 'Allocated';
    assets[idx].employeeId = employeeId;
    assets[idx].allocationDate = new Date().toISOString().split('T')[0];

    await dbReplaceAll('assets', assets.map(a => ({ id: a.id, data: a })));
    res.sendStatus(200);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appAsset.post('/api/assets/:id/recover', async (req, res) => {
  try {
    const assets = await dbFetchAll('assets', seedAssets);
    const id = req.params.id;

    const idx = assets.findIndex(a => a.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Asset not found' });

    assets[idx].status = 'Available';
    assets[idx].employeeId = null;
    assets[idx].allocationDate = null;

    await dbReplaceAll('assets', assets.map(a => ({ id: a.id, data: a })));
    res.sendStatus(200);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appAsset.listen(5005, () => console.log('🚀 Asset Microservice running on Port 5005'));

// ----------------------------------------------------
// 6. Compliance & Audit Microservice - Port 5006
// ----------------------------------------------------
const appAudit = express();
appAudit.use(cors());
appAudit.use(cookieParser());
appAudit.use(express.json());
appAudit.use(authenticate);

appAudit.get('/api/audit-logs', async (req, res) => {
  try {
    const logs = await dbFetchAll('audit_logs', []);
    if (req.user && req.user.companyId !== '*') {
      return res.json(logs.filter(l => l.companyId === req.user.companyId));
    }
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appAudit.post('/api/audit-logs', async (req, res) => {
  try {
    const logs = await dbFetchAll('audit_logs', []);
    const { module, action, employeeName, employeeRole, companyId } = req.body;

    const newLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      employeeName,
      employeeRole,
      companyId,
      module,
      action,
      ipAddress: '192.168.1.' + Math.floor(Math.random() * 254 + 1)
    };

    logs.unshift(newLog);
    // Cap at 200 logs
    const capped = logs.slice(0, 200);
    await dbReplaceAll('audit_logs', capped.map(l => ({ id: l.id, data: l })));
    res.status(201).json(newLog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

appAudit.listen(5006, () => console.log('🚀 Compliance/Audit Microservice running on Port 5006'));
