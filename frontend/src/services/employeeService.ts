import { Employee, Company } from '../data/mockData';
import { getServiceUrl } from './config';

const BASE_URL = getServiceUrl(import.meta.env.VITE_EMPLOYEE_SERVICE_URL, 'http://localhost:5001/api');
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

/**
 * Service to interact with the Employee Microservice.
 */
export const employeeService = {
  /**
   * Fetches all employees from the Employee Microservice
   */
  async getEmployees(): Promise<Employee[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_employees');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/employees`);
    if (!res.ok) throw new Error('Failed to fetch employees');
    return res.json();
  },

  /**
   * Updates employee records in the Employee Microservice
   */
  async updateEmployee(employee: Employee): Promise<Employee> {
    if (USE_MOCK) {
      const employees = await this.getEmployees();
      const updated = employees.map(e => e.id === employee.id ? employee : e);
      localStorage.setItem('hrms_employees', JSON.stringify(updated));
      return employee;
    }
    const res = await fetch(`${BASE_URL}/employees/${employee.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employee),
    });
    if (!res.ok) throw new Error('Failed to update employee');
    return res.json();
  },

  /**
   * Adds a new employee (Onboarding) in the Employee Microservice
   */
  async addEmployee(
    emp: Omit<Employee, 'id' | 'employeeCode'>,
    companies: Company[]
  ): Promise<Employee> {
    if (USE_MOCK) {
      const employees = await this.getEmployees();
      const count = employees.filter(e => e.companyId === emp.companyId).length + 1;
      const companyCode = companies.find(c => c.id === emp.companyId)?.code || 'EMP';
      const employeeCode = `${companyCode}${String(count).padStart(3, '0')}`;
      const id = `emp_${Date.now()}`;
      
      const newEmployee: Employee = {
        ...emp,
        id,
        employeeCode,
      };
      
      const updated = [...employees, newEmployee];
      localStorage.setItem('hrms_employees', JSON.stringify(updated));
      return newEmployee;
    }
    const res = await fetch(`${BASE_URL}/employees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(emp),
    });
    if (!res.ok) throw new Error('Failed to add employee');
    return res.json();
  }
};
