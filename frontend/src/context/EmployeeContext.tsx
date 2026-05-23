import React, { createContext, useContext, useState, useEffect } from 'react';
import { Employee } from '../data/mockData';
import { employeeService } from '../services/employeeService';
import { useSession } from './SessionContext';
import { auditService } from '../services/auditService';

interface EmployeeContextType {
  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id' | 'employeeCode'>) => Promise<void>;
  updateEmployee: (emp: Employee) => Promise<void>;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export const EmployeeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const { companies, currentUser, currentRole, selectedCompany, isAuthenticated } = useSession();

  useEffect(() => {
    if (!isAuthenticated) {
      setEmployees([]);
      return;
    }
    const fetchEmployees = async () => {
      let list = await employeeService.getEmployees();
      const useMock = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
      if (list.length === 0 && useMock) {
        // Fallback seed
        const { mockEmployees } = await import('../data/mockData');
        localStorage.setItem('hrms_employees', JSON.stringify(mockEmployees));
        list = mockEmployees;
      }
      setEmployees(list);
    };
    fetchEmployees();
  }, [isAuthenticated]);

  const addEmployee = async (emp: Omit<Employee, 'id' | 'employeeCode'>) => {
    const newEmp = await employeeService.addEmployee(emp, companies);
    setEmployees(prev => [...prev, newEmp]);
    
    // Write audit log
    const userDisplay = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'System Simulator';
    await auditService.addAuditLog(
      'Employee Management',
      `Onboarded new employee: ${newEmp.firstName} ${newEmp.lastName} (Code: ${newEmp.employeeCode})`,
      userDisplay,
      currentRole,
      selectedCompany.id
    );
    window.dispatchEvent(new Event('hrms_audit_log_added'));
  };

  const updateEmployee = async (emp: Employee) => {
    const updated = await employeeService.updateEmployee(emp);
    setEmployees(prev => prev.map(e => e.id === updated.id ? updated : e));

    // Write audit log
    const userDisplay = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'System Simulator';
    await auditService.addAuditLog(
      'Employee Management',
      `Updated employee record for ${emp.firstName} ${emp.lastName}`,
      userDisplay,
      currentRole,
      selectedCompany.id
    );
    window.dispatchEvent(new Event('hrms_audit_log_added'));
  };

  return (
    <EmployeeContext.Provider value={{ employees, addEmployee, updateEmployee }}>
      {children}
    </EmployeeContext.Provider>
  );
};

export const useEmployees = () => {
  const context = useContext(EmployeeContext);
  if (!context) throw new Error('useEmployees must be used within EmployeeProvider');
  return context;
};
