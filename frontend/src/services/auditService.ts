import { AuditLog } from '../data/mockData';
import { getServiceUrl } from './config';

const BASE_URL = getServiceUrl(import.meta.env.VITE_AUDIT_SERVICE_URL, 'http://localhost:5006/api');
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

/**
 * Service to interact with the Compliance/Audit Microservice.
 */
export const auditService = {
  async getAuditLogs(): Promise<AuditLog[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_audit_logs');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/audit-logs`);
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  },

  async saveAuditLogs(logs: AuditLog[]): Promise<void> {
    if (USE_MOCK) {
      localStorage.setItem('hrms_audit_logs', JSON.stringify(logs));
    }
  },

  /**
   * Appends an audit log
   */
  async addAuditLog(
    module: string,
    action: string,
    employeeName: string,
    employeeRole: string,
    companyId: string
  ): Promise<AuditLog> {
    if (USE_MOCK) {
      const logs = await this.getAuditLogs();
      const newLog: AuditLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        timestamp: new Date().toISOString(),
        employeeName,
        employeeRole,
        companyId,
        module,
        action,
        ipAddress: '192.168.1.' + Math.floor(Math.random() * 254 + 1),
      };
      
      const updated = [newLog, ...logs].slice(0, 100);
      await this.saveAuditLogs(updated);
      return newLog;
    }
    const res = await fetch(`${BASE_URL}/audit-logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        module,
        action,
        employeeName,
        employeeRole,
        companyId,
      }),
    });
    if (!res.ok) throw new Error('Failed to add audit log');
    return res.json();
  }
};
