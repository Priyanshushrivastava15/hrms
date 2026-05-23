import React, { createContext, useContext, useState, useEffect } from 'react';
import { HelpdeskTicket } from '../data/mockData';
import { helpdeskService } from '../services/helpdeskService';
import { useSession } from './SessionContext';
import { auditService } from '../services/auditService';

interface HelpdeskContextType {
  tickets: HelpdeskTicket[];
  createTicket: (title: string, description: string, category: HelpdeskTicket['category'], priority: HelpdeskTicket['priority']) => Promise<void>;
  addTicketMessage: (ticketId: string, message: string) => Promise<void>;
  resolveTicket: (ticketId: string) => Promise<void>;
  closeTicket: (ticketId: string) => Promise<void>;
  assignTicket: (ticketId: string, agentId: string, agentName: string) => Promise<void>;
}

const HelpdeskContext = createContext<HelpdeskContextType | undefined>(undefined);

export const HelpdeskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tickets, setTickets] = useState<HelpdeskTicket[]>([]);
  const { currentUser, currentRole, selectedCompany, isAuthenticated } = useSession();

  useEffect(() => {
    if (!isAuthenticated) {
      setTickets([]);
      return;
    }
    const fetchTickets = async () => {
      let list = await helpdeskService.getTickets();
      const useMock = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
      if (list.length === 0 && useMock) {
        const { initialHelpdeskTickets } = await import('../data/mockData');
        localStorage.setItem('hrms_tickets', JSON.stringify(initialHelpdeskTickets));
        list = initialHelpdeskTickets;
      }
      setTickets(list);
    };
    fetchTickets();
  }, [isAuthenticated]);

  const addAuditLogHelper = async (module: string, action: string) => {
    const userDisplay = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'System Simulator';
    await auditService.addAuditLog(module, action, userDisplay, currentRole, selectedCompany.id);
    window.dispatchEvent(new Event('hrms_audit_log_added'));
  };

  const createTicket = async (title: string, description: string, category: HelpdeskTicket['category'], priority: HelpdeskTicket['priority']) => {
    if (!currentUser) return;
    const name = `${currentUser.firstName} ${currentUser.lastName}`;
    const newTkt = await helpdeskService.createTicket(currentUser.id, name, selectedCompany.id, title, description, category, priority);
    setTickets(prev => [newTkt, ...prev]);
    await addAuditLogHelper('Helpdesk', `Opened new support ticket: "${title}" (Category: ${category})`);
  };

  const addTicketMessage = async (ticketId: string, message: string) => {
    if (!currentUser) return;
    const name = `${currentUser.firstName} ${currentUser.lastName}`;
    const updated = await helpdeskService.addTicketMessage(ticketId, currentUser.id, name, message, currentRole);
    if (!updated) return;
    const allTkts = await helpdeskService.getTickets();
    setTickets(allTkts);
    await addAuditLogHelper('Helpdesk', `Replied to ticket ID: ${ticketId}`);
  };

  const resolveTicket = async (ticketId: string) => {
    if (!currentUser) return;
    await helpdeskService.updateTicketStatus(ticketId, 'Resolved');
    const allTkts = await helpdeskService.getTickets();
    setTickets(allTkts);
    await addAuditLogHelper('Helpdesk', `Resolved ticket ID: ${ticketId}`);
  };

  const closeTicket = async (ticketId: string) => {
    if (!currentUser) return;
    await helpdeskService.updateTicketStatus(ticketId, 'Closed');
    const allTkts = await helpdeskService.getTickets();
    setTickets(allTkts);
    await addAuditLogHelper('Helpdesk', `Closed ticket ID: ${ticketId}`);
  };

  const assignTicket = async (ticketId: string, agentId: string, agentName: string) => {
    if (!currentUser) return;
    await helpdeskService.assignTicket(ticketId, agentId);
    const allTkts = await helpdeskService.getTickets();
    setTickets(allTkts);
    await addAuditLogHelper('Helpdesk', `Assigned ticket ID: ${ticketId} to ${agentName}`);
  };

  return (
    <HelpdeskContext.Provider value={{ tickets, createTicket, addTicketMessage, resolveTicket, closeTicket, assignTicket }}>
      {children}
    </HelpdeskContext.Provider>
  );
};

export const useHelpdesk = () => {
  const context = useContext(HelpdeskContext);
  if (!context) throw new Error('useHelpdesk must be used within HelpdeskProvider');
  return context;
};
