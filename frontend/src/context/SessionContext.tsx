import React, { createContext, useContext, useState, useEffect } from 'react';
import { Company, Employee, mockCompanies, mockEmployees, initialHRConfig } from '../data/mockData';
import { auditService } from '../services/auditService';
import { getServiceUrl } from '../services/config';

interface SessionContextType {
  companies: Company[];
  selectedCompany: Company;
  setSelectedCompany: (c: Company) => void;
  currentRole: string;
  setCurrentRole: (role: string) => void;
  currentUser: Employee;
  setCurrentUser: (emp: Employee) => void;
  hrConfig: typeof initialHRConfig;
  setHrConfig: React.Dispatch<React.SetStateAction<typeof initialHRConfig>>;
  clearAllData: () => void;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<any>;
  logout: () => void;
  mustReset: boolean;
  changePassword: (newPassword: string) => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companies] = useState<Company[]>(mockCompanies);
  const [selectedCompany, setSelectedCompanyState] = useState<Company>(() => {
    const saved = localStorage.getItem('hrms_selected_company_id');
    return mockCompanies.find(c => c.id === saved) || mockCompanies[1]; // default to Nexus Tech
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('hrms_token') || null;
  });

  const [mustReset, setMustReset] = useState<boolean>(() => {
    return localStorage.getItem('hrms_must_reset') === 'true';
  });

  const [currentRole, setCurrentRoleState] = useState<string>(() => {
    return localStorage.getItem('hrms_current_role') || 'Super Admin';
  });

  const [currentUser, setCurrentUserState] = useState<Employee>(() => {
    const savedRole = localStorage.getItem('hrms_current_role') || 'Super Admin';
    if (savedRole === 'Super Admin') return mockEmployees[0];
    if (savedRole === 'HR Admin') return mockEmployees[1];
    if (savedRole === 'HOD') return mockEmployees[2];
    if (savedRole === 'Reporting Manager') return mockEmployees[3];
    return mockEmployees[4]; // Default Employee Ananya
  });

  const [hrConfig, setHrConfig] = useState<typeof initialHRConfig>(() => {
    const saved = localStorage.getItem('hrms_hr_config');
    return saved ? JSON.parse(saved) : initialHRConfig;
  });

  useEffect(() => {
    localStorage.setItem('hrms_hr_config', JSON.stringify(hrConfig));
  }, [hrConfig]);

  const addSessionLog = async (module: string, action: string, activeRole = currentRole, activeUser = currentUser) => {
    const userDisplay = activeUser ? `${activeUser.firstName} ${activeUser.lastName}` : 'System Session';
    await auditService.addAuditLog(module, action, userDisplay, activeRole, selectedCompany?.id || 'comp_vortex');
    
    // Dispatch custom event to let AuditContext know that logs were updated
    window.dispatchEvent(new Event('hrms_audit_log_added'));
  };

  const setSelectedCompany = (c: Company) => {
    setSelectedCompanyState(c);
    localStorage.setItem('hrms_selected_company_id', c.id);
    addSessionLog('Multi-Company', `Switched company tenant context to ${c.name}`);
  };

  const setCurrentRole = (role: string) => {
    setCurrentRoleState(role);
    localStorage.setItem('hrms_current_role', role);
    
    // Read employees from local storage to sync current user
    const savedEmp = localStorage.getItem('hrms_employees');
    const employeesList: Employee[] = savedEmp ? JSON.parse(savedEmp) : mockEmployees;

    let user = employeesList[0]; // Priya Sharma (Super Admin)
    if (role === 'HR Admin') user = employeesList.find(e => e.role === 'HR Admin') || employeesList[1];
    else if (role === 'Payroll Admin') user = employeesList.find(e => e.role === 'Payroll Admin') || employeesList[5];
    else if (role === 'HOD') user = employeesList.find(e => e.role === 'HOD') || employeesList[2];
    else if (role === 'Reporting Manager') user = employeesList.find(e => e.role === 'Reporting Manager') || employeesList[3];
    else if (role === 'Employee') user = employeesList.find(e => e.id === 'emp_nexus_employee') || employeesList[4];
    else if (role === 'IT Admin') user = employeesList.find(e => e.role === 'IT Admin') || employeesList[8];
    
    setCurrentUserState(user);
    addSessionLog('Authentication', `Switched role simulator to ${role} (${user.firstName} ${user.lastName})`, role, user);
  };

  const setCurrentUser = (emp: Employee) => {
    setCurrentUserState(emp);
    addSessionLog('User Session', `Switched active user to ${emp.firstName} ${emp.lastName}`);
  };

  const clearAllData = () => {
    localStorage.removeItem('hrms_hr_config');
    localStorage.removeItem('hrms_employees');
    localStorage.removeItem('hrms_selected_company_id');
    localStorage.removeItem('hrms_current_role');
    alert('Session caches cleared.');
    window.location.reload();
  };

  const getAuthBaseUrl = () => {
    const envEmpUrl = import.meta.env.VITE_EMPLOYEE_SERVICE_URL;
    const baseUrl = getServiceUrl(envEmpUrl, 'http://localhost:5001/api');
    return baseUrl.replace('/api', '/auth');
  };

  const login = async (email: string, password: string) => {
    const response = await fetch(`${getAuthBaseUrl()}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'Authentication failed');
    }

    const data = await response.json();
    const jwtToken = data.token;
    localStorage.setItem('hrms_token', jwtToken);
    setToken(jwtToken);
    
    if (data.user) {
      // It is an Employee login!
      setCurrentRoleState(data.user.role);
      localStorage.setItem('hrms_current_role', data.user.role);
      setCurrentUserState(data.user);
      
      // Auto-set the correct company tenant context for multi-company isolation
      const matchingCompany = companies.find(c => c.id === data.user.companyId);
      if (matchingCompany) {
        setSelectedCompanyState(matchingCompany);
        localStorage.setItem('hrms_selected_company_id', matchingCompany.id);
      }
      
      addSessionLog('Authentication', `Logged in as employee ${data.user.firstName} ${data.user.lastName} (${data.user.role})`, data.user.role, data.user);
    } else {
      // It is a Super Admin login!
      setCurrentRole('Super Admin');
    }

    if (data.mustChangePassword) {
      setMustReset(true);
      localStorage.setItem('hrms_must_reset', 'true');
    } else {
      setMustReset(false);
      localStorage.removeItem('hrms_must_reset');
    }

    return data;
  };

  const changePassword = async (newPassword: string) => {
    const activeToken = token || localStorage.getItem('hrms_token');
    const response = await fetch(`${getAuthBaseUrl()}/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${activeToken}`
      },
      body: JSON.stringify({ newPassword }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to update password');
    }

    setMustReset(false);
    localStorage.removeItem('hrms_must_reset');
    addSessionLog('Authentication', 'Successfully reset default temporary password to a new private password');
  };

  const logout = () => {
    localStorage.removeItem('hrms_token');
    localStorage.removeItem('hrms_current_role');
    localStorage.removeItem('hrms_must_reset');
    setToken(null);
    setMustReset(false);
    window.location.reload();
  };

  const isAuthenticated = !!token;

  return (
    <SessionContext.Provider value={{
      companies,
      selectedCompany,
      setSelectedCompany,
      currentRole,
      setCurrentRole,
      currentUser,
      setCurrentUser,
      hrConfig,
      setHrConfig,
      clearAllData,
      token,
      isAuthenticated,
      login,
      logout,
      mustReset,
      changePassword
    }}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used within SessionProvider');
  return context;
};
