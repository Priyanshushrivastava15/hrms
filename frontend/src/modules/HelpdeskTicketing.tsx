import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from '../context/SessionContext';
import { useHelpdesk } from '../context/HelpdeskContext';
import { useEmployees } from '../context/EmployeeContext';
import { HelpdeskTicket } from '../data/mockData';
import {
  LifeBuoy,
  Plus,
  Send,
  MessageSquare,
  CheckCircle,
  XCircle,
  UserCheck,
  Clock,
  AlertTriangle,
  CheckCheck,
  X,
  UserCog
} from 'lucide-react';

// ─── Toast System ────────────────────────────────────────────────────────────
interface Toast { id: string; type: 'success' | 'error' | 'info'; message: string; }

const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = useCallback((type: Toast['type'], message: string) => {
    const id = `toast_${Date.now()}`;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);
  return { toasts, addToast };
};

const ToastContainer: React.FC<{ toasts: Toast[] }> = ({ toasts }) => (
  <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
    {toasts.map(t => (
      <div key={t.id} className={`flex items-center space-x-2.5 px-4 py-3 rounded-xl shadow-2xl border text-xs font-semibold animate-fade-in max-w-xs pointer-events-auto backdrop-blur-sm ${
        t.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300' :
        t.type === 'error' ? 'bg-rose-950/90 border-rose-500/30 text-rose-300' :
        'bg-indigo-950/90 border-indigo-500/30 text-indigo-300'
      }`}>
        {t.type === 'success' ? <CheckCircle size={14} /> : t.type === 'error' ? <XCircle size={14} /> : <Clock size={14} />}
        <span>{t.message}</span>
      </div>
    ))}
  </div>
);

// ─── SLA Timer Helpers ────────────────────────────────────────────────────────
const getSlaElapsed = (createdAt: string) => {
  const diff = Date.now() - new Date(createdAt).getTime();
  const hours = Math.floor(diff / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
};

const getSlaColor = (priority: HelpdeskTicket['priority'], createdAt: string) => {
  const hours = (Date.now() - new Date(createdAt).getTime()) / 3_600_000;
  const thresholds: Record<string, number> = { Critical: 4, High: 8, Medium: 24, Low: 72 };
  const limit = thresholds[priority] ?? 24;
  if (hours >= limit) return 'text-rose-500 bg-rose-500/10';
  if (hours >= limit * 0.7) return 'text-amber-500 bg-amber-500/10';
  return 'text-emerald-500 bg-emerald-500/10';
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const HelpdeskTicketing: React.FC = () => {
  const { selectedCompany, currentRole, currentUser } = useSession();
  const { tickets, createTicket, addTicketMessage, resolveTicket, closeTicket, assignTicket } = useHelpdesk();
  const { employees } = useEmployees();
  const { toasts, addToast } = useToast();

  const companyTickets = tickets.filter(t => t.companyId === selectedCompany.id);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(companyTickets[0]?.id || null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed'>('All');
  const [nowTick, setNowTick] = useState(Date.now());

  // Tick every minute to update SLA timers
  useEffect(() => {
    const interval = setInterval(() => setNowTick(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, []);

  // Create ticket states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'IT Support' | 'HR Query' | 'Payroll Query' | 'Admin'>('IT Support');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [description, setDescription] = useState('');
  const [replyText, setReplyText] = useState('');
  const [assignAgentId, setAssignAgentId] = useState('');

  // Support agents (IT/HR admins)
  const supportAgents = employees.filter(e =>
    (e.role === 'IT Admin' || e.role === 'HR Admin') && e.companyId === selectedCompany.id
  );

  const filteredTickets = companyTickets.filter(t =>
    statusFilter === 'All' || t.status === statusFilter
  );

  const activeTicket = companyTickets.find(t => t.id === activeTicketId);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { addToast('error', 'Please enter a ticket subject summary.'); return; }
    if (!description.trim()) { addToast('error', 'Please describe your issue in detail.'); return; }
    await createTicket(title, description, category, priority);
    setTitle(''); setDescription(''); setShowCreateModal(false);
    addToast('success', 'Support ticket raised! Representatives will respond shortly.');
    setTimeout(() => {
      const fresh = tickets[0];
      if (fresh) setActiveTicketId(fresh.id);
    }, 200);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicketId) return;
    await addTicketMessage(activeTicketId, replyText);
    setReplyText('');
    addToast('success', 'Message sent to helpdesk thread.');
  };

  const handleResolve = async () => {
    if (!activeTicketId) return;
    await resolveTicket(activeTicketId);
    addToast('success', 'Ticket marked as Resolved. Awaiting employee confirmation.');
    setActiveTicketId(null);
  };

  const handleClose = async () => {
    if (!activeTicketId) return;
    await closeTicket(activeTicketId);
    addToast('info', 'Ticket Closed and archived in helpdesk logs.');
    setActiveTicketId(null);
  };

  const handleAssign = async () => {
    if (!activeTicketId || !assignAgentId) { addToast('error', 'Please select a support agent to assign.'); return; }
    const agent = employees.find(e => e.id === assignAgentId);
    const agentName = agent ? `${agent.firstName} ${agent.lastName}` : 'Agent';
    await assignTicket(activeTicketId, assignAgentId, agentName);
    setAssignAgentId('');
    addToast('success', `Ticket assigned to ${agentName} successfully.`);
  };

  const getPriorityColor = (prio: HelpdeskTicket['priority']) => {
    if (prio === 'Critical') return 'bg-red-500/10 text-red-500 border-red-500/20 font-bold';
    if (prio === 'High') return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    if (prio === 'Medium') return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    return 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-750';
  };

  const getStatusBadge = (status: HelpdeskTicket['status']) => {
    if (status === 'Open') return 'bg-emerald-500/10 text-emerald-500';
    if (status === 'In Progress') return 'bg-indigo-500/10 text-indigo-500 animate-pulse';
    if (status === 'Resolved') return 'bg-teal-500/10 text-teal-500';
    return 'bg-slate-200 dark:bg-slate-800 text-slate-400';
  };

  const isAdmin = currentRole === 'IT Admin' || currentRole === 'HR Admin' || currentRole === 'Super Admin';
  const isActiveOpen = activeTicket && (activeTicket.status === 'Open' || activeTicket.status === 'In Progress');

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} />

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">
            IT &amp; HR Helpdesk communications
          </h2>
          <p className="text-xxs text-slate-400 mt-0.5">
            Raise support tickets, track SLA timers, and manage IT/HR grievance resolutions.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* Status filter */}
          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg text-xxs font-semibold shadow-inner">
            {(['All', 'Open', 'In Progress', 'Resolved', 'Closed'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1 rounded-md transition-colors ${statusFilter === s ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-3 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-xxs font-semibold shadow-xs flex items-center space-x-1.5"
          >
            <Plus size={14} />
            <span>Raise Ticket</span>
          </button>
        </div>
      </div>

      {/* CHAT SPLIT PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[560px] animate-fade-in">

        {/* LEFT: TICKET LIST */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden lg:col-span-1">
          <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
            <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider">
              Tickets ({filteredTickets.length})
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850 p-2 space-y-1">
            {filteredTickets.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <CheckCircle size={32} className="mx-auto text-emerald-500/60 mb-2" />
                <p className="text-xs">No tickets match filter.</p>
              </div>
            ) : (
              filteredTickets.map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTicketId(t.id)}
                  className={`w-full p-3 rounded-lg text-left text-xxs flex flex-col space-y-1.5 transition-colors ${
                    t.id === activeTicketId
                      ? 'bg-slate-100 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-850/50'
                      : 'hover:bg-slate-50/50 dark:hover:bg-slate-900/40 border border-transparent'
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-2 max-w-[130px]">
                      {t.title}
                    </span>
                    <span className={`text-[8px] font-bold font-mono px-1.5 py-0.5 rounded-full border ${getPriorityColor(t.priority)}`}>
                      {t.priority.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-slate-400 truncate leading-relaxed">{t.description}</p>
                  <div className="flex justify-between items-center text-[9px] text-slate-400 border-t border-slate-100/40 dark:border-slate-850/40 pt-1.5 w-full">
                    {/* SLA Timer */}
                    <span className={`px-1.5 py-0.5 rounded font-mono font-bold text-[8px] ${getSlaColor(t.priority, t.createdAt)}`} title="SLA elapsed time">
                      ⏱ {getSlaElapsed(t.createdAt)}
                    </span>
                    <span className={`px-1.5 py-0.2 rounded-full font-bold font-mono ${getStatusBadge(t.status)}`}>
                      {t.status.toUpperCase()}
                    </span>
                  </div>
                  {nowTick && null /* force re-render on tick */}
                </button>
              ))
            )}
          </div>
        </div>

        {/* RIGHT: ACTIVE CHAT */}
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden lg:col-span-2">
          {activeTicket ? (
            <>
              {/* Chat Header */}
              <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <span className="text-xxs font-mono text-indigo-500 uppercase font-bold">{activeTicket.category} Query</span>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{activeTicket.title}</h3>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>By: {activeTicket.employeeName}</span>
                      <span>•</span>
                      <span>Created: {new Date(activeTicket.createdAt).toLocaleDateString()}</span>
                      <span className={`px-1.5 py-0.5 rounded font-mono font-bold text-[8px] ${getSlaColor(activeTicket.priority, activeTicket.createdAt)}`}>
                        ⏱ SLA: {getSlaElapsed(activeTicket.createdAt)} elapsed
                      </span>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-[9px] font-bold font-mono ${getStatusBadge(activeTicket.status)}`}>
                    {activeTicket.status.toUpperCase()}
                  </div>
                </div>

                {/* Admin action bar */}
                {isAdmin && isActiveOpen && (
                  <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                    {/* Assign Agent */}
                    <div className="flex items-center gap-1.5">
                      <select
                        value={assignAgentId}
                        onChange={e => setAssignAgentId(e.target.value)}
                        className="px-2 py-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-[10px] text-slate-600 dark:text-slate-400 focus:ring-1 focus:ring-brand-500 outline-none"
                      >
                        <option value="">-- Assign Agent --</option>
                        {supportAgents.map(a => (
                          <option key={a.id} value={a.id}>{a.firstName} {a.lastName} ({a.role})</option>
                        ))}
                      </select>
                      <button
                        onClick={handleAssign}
                        className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 rounded text-[10px] font-bold flex items-center gap-1"
                      >
                        <UserCog size={10} /> Assign
                      </button>
                    </div>
                    {/* Resolve */}
                    <button
                      onClick={handleResolve}
                      className="px-2 py-1 bg-teal-500/10 hover:bg-teal-500/20 text-teal-500 rounded text-[10px] font-bold flex items-center gap-1"
                    >
                      <CheckCheck size={10} /> Mark Resolved
                    </button>
                    {/* Close */}
                    <button
                      onClick={handleClose}
                      className="px-2 py-1 bg-slate-500/10 hover:bg-slate-500/20 text-slate-500 rounded text-[10px] font-bold flex items-center gap-1"
                    >
                      <X size={10} /> Close Ticket
                    </button>
                  </div>
                )}

                {/* Resolved / Closed view-only banner */}
                {activeTicket.status === 'Resolved' && (
                  <div className="mt-2 px-3 py-2 bg-teal-500/10 border border-teal-500/20 rounded-lg text-[10px] text-teal-500 font-semibold flex items-center gap-1.5">
                    <CheckCheck size={12} /> This ticket has been resolved by the support team.
                    {isAdmin && (
                      <button onClick={handleClose} className="ml-auto underline text-slate-400 hover:text-slate-600">Close permanently</button>
                    )}
                  </div>
                )}
                {activeTicket.status === 'Closed' && (
                  <div className="mt-2 px-3 py-2 bg-slate-500/10 border border-slate-500/20 rounded-lg text-[10px] text-slate-400 font-semibold flex items-center gap-1.5">
                    <X size={12} /> Ticket closed and archived.
                  </div>
                )}
              </div>

              {/* Chat feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30 dark:bg-slate-950/20">
                {activeTicket.chatHistory.map((chat, idx) => {
                  const isMe = chat.senderId === currentUser.id;
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col space-y-1 max-w-[75%] ${isMe ? 'self-end ml-auto items-end' : 'self-start items-start'}`}
                    >
                      <div className="flex items-center space-x-1.5 text-[9px] text-slate-400 font-semibold">
                        <span>{chat.senderName}</span>
                        <span>•</span>
                        <span>{new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className={`p-3 rounded-xl text-xxs leading-relaxed shadow-xxs ${
                        isMe
                          ? 'bg-indigo-600 text-white rounded-tr-none'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-350 rounded-tl-none'
                      }`}>
                        {chat.message}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Send Form - only if ticket is still active */}
              {(activeTicket.status === 'Open' || activeTicket.status === 'In Progress') && (
                <form onSubmit={handleSendReply} className="p-3 border-t border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder={isAdmin ? 'Reply as support representative...' : 'Message helpdesk support desk...'}
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xxs outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <button
                    type="submit"
                    disabled={!replyText}
                    className="p-2 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 text-white rounded-xl transition-all shadow-xs shrink-0"
                  >
                    <Send size={14} />
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center space-y-2">
              <MessageSquare size={36} className="text-slate-300 dark:text-slate-800" />
              <p className="text-xs">No active helpdesk ticket selected.</p>
              <p className="text-xxs text-slate-500">Raise or choose a support ticket from the list.</p>
            </div>
          )}
        </div>
      </div>

      {/* CREATE TICKET MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center space-x-2 mb-1">
              <LifeBuoy className="text-brand-500" size={18} />
              <span>Raise Support Ticket &amp; Grievances</span>
            </h3>
            <p className="text-xxs text-slate-400 mb-4">Submit support tickets to IT, HR, or Payroll Admins.</p>

            <form onSubmit={handleCreateTicket} className="space-y-3.5 text-xxs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Subject Summary *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                  placeholder="e.g. Dual screen issue on macOS / April TDS error"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="IT Support">IT Support</option>
                    <option value="HR Query">HR Query</option>
                    <option value="Payroll Query">Payroll Query</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Detailed Query Description *</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Describe your issue with error codes or context..."
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              {/* SLA hint */}
              <div className="px-3 py-2 bg-amber-500/5 border border-amber-500/20 rounded-lg flex items-center gap-2">
                <AlertTriangle size={12} className="text-amber-500 shrink-0" />
                <p className="text-[10px] text-amber-600 dark:text-amber-400">
                  SLA thresholds: <strong>Critical ≤ 4h</strong> · <strong>High ≤ 8h</strong> · <strong>Medium ≤ 24h</strong> · <strong>Low ≤ 72h</strong>
                </p>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm"
                >
                  Raise Ticket
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 font-semibold rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
