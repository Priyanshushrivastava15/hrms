import { HelpdeskTicket } from '../data/mockData';
import { getServiceUrl } from './config';

const BASE_URL = getServiceUrl(import.meta.env.VITE_HELPDESK_SERVICE_URL, 'http://localhost:5004/api');
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

/**
 * Service to interact with the IT/Helpdesk Support Microservice.
 */
export const helpdeskService = {
  async getTickets(): Promise<HelpdeskTicket[]> {
    if (USE_MOCK) {
      const saved = localStorage.getItem('hrms_tickets');
      return saved ? JSON.parse(saved) : [];
    }
    const res = await fetch(`${BASE_URL}/tickets`);
    if (!res.ok) throw new Error('Failed to fetch tickets');
    return res.json();
  },

  async saveTickets(tickets: HelpdeskTicket[]): Promise<void> {
    if (USE_MOCK) {
      localStorage.setItem('hrms_tickets', JSON.stringify(tickets));
    }
  },

  /**
   * Submits a support ticket
   */
  async createTicket(
    employeeId: string,
    employeeName: string,
    companyId: string,
    title: string,
    description: string,
    category: HelpdeskTicket['category'],
    priority: HelpdeskTicket['priority']
  ): Promise<HelpdeskTicket> {
    if (USE_MOCK) {
      const tickets = await this.getTickets();
      const newTicket: HelpdeskTicket = {
        id: `tkt_${Date.now()}`,
        employeeId,
        employeeName,
        companyId,
        title,
        description,
        category,
        priority,
        status: 'Open',
        createdAt: new Date().toISOString(),
        chatHistory: [
          { senderId: employeeId, senderName: employeeName, message: description, timestamp: new Date().toISOString() }
        ]
      };

      await this.saveTickets([newTicket, ...tickets]);
      return newTicket;
    }
    const res = await fetch(`${BASE_URL}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employeeId,
        employeeName,
        companyId,
        title,
        description,
        category,
        priority,
      }),
    });
    if (!res.ok) throw new Error('Failed to create ticket');
    return res.json();
  },

  /**
   * Adds chat responses to tickets and updates ticket state
   */
  async addTicketMessage(
    ticketId: string,
    senderId: string,
    senderName: string,
    message: string,
    senderRole: string
  ): Promise<HelpdeskTicket | null> {
    if (USE_MOCK) {
      const tickets = await this.getTickets();
      const t = tickets.find(x => x.id === ticketId);
      if (!t) return null;

      const isSupportAgent = senderRole === 'IT Admin' || senderRole === 'HR Admin';
      const newStatus = isSupportAgent ? 'In Progress' : t.status;
      const assignedToId = t.assignedToId || (isSupportAgent ? senderId : undefined);

      let updatedTicket: HelpdeskTicket | null = null;
      const updated = tickets.map(tkt => {
        if (tkt.id === ticketId) {
          updatedTicket = {
            ...tkt,
            status: newStatus as HelpdeskTicket['status'],
            assignedToId,
            chatHistory: [
              ...tkt.chatHistory,
              { senderId, senderName, message, timestamp: new Date().toISOString() }
            ]
          };
          return updatedTicket;
        }
        return tkt;
      });

      await this.saveTickets(updated);
      return updatedTicket;
    }
    const res = await fetch(`${BASE_URL}/tickets/${ticketId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderId,
        senderName,
        message,
        senderRole,
      }),
    });
    if (!res.ok) throw new Error('Failed to add ticket message');
    return res.json();
  },

  /**
   * Updates a ticket status (Resolved / Closed)
   */
  async updateTicketStatus(ticketId: string, status: HelpdeskTicket['status']): Promise<void> {
    if (USE_MOCK) {
      const tickets = await this.getTickets();
      const updated = tickets.map(t => t.id === ticketId ? { ...t, status } : t);
      await this.saveTickets(updated);
      return;
    }
    const res = await fetch(`${BASE_URL}/tickets/${ticketId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update ticket status');
  },

  /**
   * Assigns a ticket to a support agent
   */
  async assignTicket(ticketId: string, agentId: string): Promise<void> {
    if (USE_MOCK) {
      const tickets = await this.getTickets();
      const updated = tickets.map(t => t.id === ticketId ? { ...t, assignedToId: agentId, status: 'In Progress' as const } : t);
      await this.saveTickets(updated);
      return;
    }
    const res = await fetch(`${BASE_URL}/tickets/${ticketId}/assign`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentId }),
    });
    if (!res.ok) throw new Error('Failed to assign ticket');
  }
};
