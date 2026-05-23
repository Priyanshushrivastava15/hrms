import React, { useState, useCallback, useMemo } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import {
  Megaphone,
  Gift,
  Star,
  Plus,
  Bell,
  PartyPopper,
  Users,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Pin
} from 'lucide-react';

// ─── Toast System ─────────────────────────────────────────────────────────────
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

// ─── Announcement Interface ───────────────────────────────────────────────────
interface Announcement {
  id: string;
  title: string;
  body: string;
  type: 'General' | 'Policy' | 'Event' | 'Celebration' | 'Urgent';
  author: string;
  date: string;
  pinned: boolean;
  companyId: string;
}

// ─── Seed Announcements ───────────────────────────────────────────────────────
const seedAnnouncements: Announcement[] = [
  {
    id: 'ann_001',
    title: 'Welcome to the New HRMS Portal!',
    body: 'We are excited to launch our Enterprise HRMS platform. All employees can now manage attendance, leaves, payslips, and helpdesk tickets from this centralized portal. Please update your profile details within the first week.',
    type: 'General',
    author: 'Priya Sharma (Super Admin)',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    pinned: true,
    companyId: 'comp_vortex',
  },
  {
    id: 'ann_002',
    title: 'Updated Leave Encashment Policy — FY 2026',
    body: 'Effective June 1, 2026, the carry-forward cap for Earned Leave (EL) has been revised to 10 days per year. Any excess EL will be automatically encashed at basic salary. Please check with HR for details.',
    type: 'Policy',
    author: 'Amit Patel (HR Admin)',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    pinned: false,
    companyId: 'comp_vortex',
  },
  {
    id: 'ann_003',
    title: 'Annual Team Building Event — June 14, 2026',
    body: 'All employees are invited to participate in our Annual Team Building Day at Marriott Pune Resort. The day includes team games, workshops, and a gala dinner. RSVP to hr@vortex.com by June 5.',
    type: 'Event',
    author: 'Priya Sharma (Super Admin)',
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
    pinned: false,
    companyId: 'comp_vortex',
  },
  {
    id: 'ann_004',
    title: 'Software Installation Requests — IT Policy Update',
    body: 'All software installation requests must be submitted via the Helpdesk portal (IT Support category) with business justification. Unauthorized installations on company hardware will trigger security alerts.',
    type: 'Urgent',
    author: 'Karan Malhotra (IT Admin)',
    date: new Date(Date.now() - 86400000 * 7).toISOString(),
    pinned: false,
    companyId: 'comp_nexus',
  },
];

// ─── Main Component ───────────────────────────────────────────────────────────
export const CommunicationHub: React.FC = () => {
  const { selectedCompany, currentRole, currentUser } = useSession();
  const { employees } = useEmployees();
  const { toasts, addToast } = useToast();

  const isAdmin = currentRole === 'Super Admin' || currentRole === 'HR Admin';
  const today = new Date();

  const [announcements, setAnnouncements] = useState<Announcement[]>(seedAnnouncements);
  const [activeTab, setActiveTab] = useState<'board' | 'birthdays' | 'anniversaries'>('board');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New announcement form
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newType, setNewType] = useState<Announcement['type']>('General');
  const [newPinned, setNewPinned] = useState(false);

  // Filter announcements by company
  const companyAnnouncements = useMemo(() =>
    announcements.filter(a => a.companyId === selectedCompany.id),
    [announcements, selectedCompany.id]
  );

  // Sort: pinned first, then by date desc
  const sortedAnnouncements = useMemo(() =>
    [...companyAnnouncements].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }),
    [companyAnnouncements]
  );

  // Birthday feed — employees whose birth month/day matches this week
  const birthdayEmployees = useMemo(() => {
    const companyEmps = employees.filter(e => e.companyId === selectedCompany.id && e.status === 'Active');
    return companyEmps.filter(e => {
      if (!e.joiningDate) return false;
      // Simulate DOB from joiningDate pattern for demo (in real app use actual DOB field)
      // We pick employees whose joining day matches this month
      const joinDate = new Date(e.joiningDate);
      return joinDate.getMonth() === today.getMonth();
    });
  }, [employees, selectedCompany.id, today]);

  // Work anniversary feed — employees whose joining anniversary is this month
  const anniversaryEmployees = useMemo(() => {
    const companyEmps = employees.filter(e => e.companyId === selectedCompany.id && e.status === 'Active');
    return companyEmps.map(e => {
      const joinDate = new Date(e.joiningDate);
      if (joinDate.getMonth() !== today.getMonth()) return null;
      const years = today.getFullYear() - joinDate.getFullYear();
      if (years <= 0) return null;
      return { ...e, years };
    }).filter(Boolean) as (typeof employees[0] & { years: number })[];
  }, [employees, selectedCompany.id, today]);

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) { addToast('error', 'Announcement title is required.'); return; }
    if (!newBody.trim() || newBody.length < 20) { addToast('error', 'Please provide a detailed announcement (min 20 characters).'); return; }

    const ann: Announcement = {
      id: `ann_${Date.now()}`,
      title: newTitle.trim(),
      body: newBody.trim(),
      type: newType,
      author: currentUser ? `${currentUser.firstName} ${currentUser.lastName} (${currentRole})` : 'HR Admin',
      date: new Date().toISOString(),
      pinned: newPinned,
      companyId: selectedCompany.id,
    };

    setAnnouncements(prev => [ann, ...prev]);
    setNewTitle(''); setNewBody(''); setNewPinned(false); setShowCreateModal(false);
    addToast('success', `Announcement "${ann.title}" published to the company notice board.`);
  };

  const handleTogglePin = (id: string) => {
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, pinned: !a.pinned } : a));
    addToast('info', 'Announcement pin status updated.');
  };

  const handleDeleteAnnouncement = (id: string, title: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
    addToast('info', `Announcement "${title}" removed from notice board.`);
  };

  const getTypeStyle = (type: Announcement['type']) => {
    const styles: Record<string, string> = {
      General: 'bg-slate-100 dark:bg-slate-800 text-slate-500',
      Policy: 'bg-blue-500/10 text-blue-500',
      Event: 'bg-emerald-500/10 text-emerald-500',
      Celebration: 'bg-amber-500/10 text-amber-500',
      Urgent: 'bg-rose-500/10 text-rose-500',
    };
    return styles[type] ?? styles.General;
  };

  const getTypeIcon = (type: Announcement['type']) => {
    if (type === 'Event') return <Calendar size={11} />;
    if (type === 'Celebration') return <PartyPopper size={11} />;
    if (type === 'Urgent') return <Bell size={11} />;
    if (type === 'Policy') return <Users size={11} />;
    return <Megaphone size={11} />;
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3_600_000);
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} />

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">
            Communication &amp; Engagement Hub
          </h2>
          <p className="text-xxs text-slate-400 mt-0.5">
            Company announcements, birthday celebrations, and work anniversary recognitions.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* Tabs */}
          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg text-xxs font-semibold shadow-inner">
            {[
              { id: 'board', label: '📢 Notice Board' },
              { id: 'birthdays', label: '🎂 Birthdays' },
              { id: 'anniversaries', label: '🌟 Anniversaries' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`px-3 py-1.5 rounded-md transition-colors ${activeTab === t.id ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {isAdmin && activeTab === 'board' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-3 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-xxs font-semibold shadow-xs flex items-center space-x-1.5"
            >
              <Plus size={14} />
              <span>New Announcement</span>
            </button>
          )}
        </div>
      </div>

      {/* NOTICE BOARD TAB */}
      {activeTab === 'board' && (
        <div className="space-y-4 animate-fade-in">
          {sortedAnnouncements.length === 0 ? (
            <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
              <Megaphone size={36} className="mx-auto text-slate-300 dark:text-slate-700" />
              <p className="text-sm text-slate-400">No announcements yet.</p>
              {isAdmin && <p className="text-xxs text-slate-500">Create the first company announcement using the button above.</p>}
            </div>
          ) : (
            sortedAnnouncements.map(ann => (
              <div key={ann.id} className={`glass-panel rounded-xl border p-5 space-y-3 transition-shadow hover:shadow-md ${
                ann.pinned ? 'border-brand-300 dark:border-brand-700/50 bg-brand-50/30 dark:bg-brand-950/20' : 'border-slate-200 dark:border-slate-800'
              }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {ann.pinned && (
                      <span className="flex items-center gap-1 text-[9px] font-bold font-mono text-brand-500 bg-brand-500/10 px-1.5 py-0.5 rounded">
                        <Pin size={9} /> PINNED
                      </span>
                    )}
                    <span className={`flex items-center gap-1 text-[9px] font-bold font-mono px-1.5 py-0.5 rounded ${getTypeStyle(ann.type)}`}>
                      {getTypeIcon(ann.type)}
                      {ann.type.toUpperCase()}
                    </span>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{ann.title}</h3>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleTogglePin(ann.id)}
                        className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${ann.pinned ? 'text-brand-500 bg-brand-500/10 hover:bg-brand-500/20' : 'text-slate-400 hover:text-brand-500'}`}
                        title={ann.pinned ? 'Unpin' : 'Pin to top'}
                      >
                        <Pin size={12} />
                      </button>
                      <button
                        onClick={() => handleDeleteAnnouncement(ann.id, ann.title)}
                        className="text-rose-400 hover:text-rose-500 transition-colors"
                        title="Delete announcement"
                      >
                        <XCircle size={14} />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-xxs text-slate-600 dark:text-slate-300 leading-relaxed">{ann.body}</p>

                <div className="flex items-center gap-3 text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2.5">
                  <span>By: <span className="font-semibold text-slate-500">{ann.author}</span></span>
                  <span>•</span>
                  <span>{new Date(ann.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  <span>•</span>
                  <span className="text-slate-400 italic">{timeAgo(ann.date)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* BIRTHDAYS TAB */}
      {activeTab === 'birthdays' && (
        <div className="space-y-4 animate-fade-in">
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-2 mb-4">
              <Gift size={16} className="text-rose-500" />
              <span>Upcoming Birthdays — {today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
            </h3>
            {birthdayEmployees.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Gift size={32} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-xs">No upcoming birthdays this month.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {birthdayEmployees.map(emp => (
                  <div key={emp.id} className="p-4 rounded-xl bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/20 border border-rose-100 dark:border-rose-900/30 flex items-center gap-3">
                    <img
                      src={emp.avatar}
                      alt={emp.firstName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-rose-200 dark:ring-rose-700"
                      onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${emp.firstName}+${emp.lastName}&background=f43f5e&color=fff`; }}
                    />
                    <div className="space-y-0.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 text-xs">{emp.firstName} {emp.lastName}</p>
                      <p className="text-[10px] text-slate-500">{emp.role} · {emp.departmentId.replace('dept_', '').toUpperCase()}</p>
                      <p className="text-[9px] text-rose-500 font-bold flex items-center gap-1">
                        <PartyPopper size={9} /> Happy Birthday! 🎂
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ANNIVERSARIES TAB */}
      {activeTab === 'anniversaries' && (
        <div className="space-y-4 animate-fade-in">
          <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-2 mb-4">
              <Star size={16} className="text-amber-500" />
              <span>Work Anniversaries — {today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
            </h3>
            {anniversaryEmployees.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Star size={32} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-xs">No work anniversaries this month.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {anniversaryEmployees.map(emp => (
                  <div key={emp.id} className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/20 border border-amber-100 dark:border-amber-900/30 flex items-center gap-3">
                    <img
                      src={emp.avatar}
                      alt={emp.firstName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-amber-200 dark:ring-amber-700"
                      onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${emp.firstName}+${emp.lastName}&background=f59e0b&color=fff`; }}
                    />
                    <div className="space-y-0.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 text-xs">{emp.firstName} {emp.lastName}</p>
                      <p className="text-[10px] text-slate-500">{emp.role} · {emp.location}</p>
                      <p className="text-[9px] text-amber-600 font-bold flex items-center gap-1">
                        <Star size={9} /> {emp.years} Year{emp.years !== 1 ? 's' : ''} at the Company 🌟
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE ANNOUNCEMENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center space-x-2 mb-1">
              <Megaphone className="text-brand-500" size={18} />
              <span>Publish Company Announcement</span>
            </h3>
            <p className="text-xxs text-slate-400 mb-4">Broadcast a notice to all employees in the selected company.</p>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3.5 text-xxs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Announcement Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Updated Payslip Policy / Q2 Town Hall Details"
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 items-end">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Category</label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                  >
                    <option value="General">General</option>
                    <option value="Policy">Policy Update</option>
                    <option value="Event">Company Event</option>
                    <option value="Celebration">Celebration</option>
                    <option value="Urgent">Urgent Alert</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-600 dark:text-slate-300 pb-1">
                    <input
                      type="checkbox"
                      checked={newPinned}
                      onChange={() => setNewPinned(!newPinned)}
                      className="rounded border-slate-350 text-indigo-600 focus:ring-0"
                    />
                    Pin to top of board
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Announcement Body *</label>
                <textarea
                  required
                  rows={5}
                  value={newBody}
                  onChange={e => setNewBody(e.target.value)}
                  placeholder="Write the full announcement message here. Be clear, concise, and include any action items..."
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 focus:outline-none"
                />
                <p className="text-[10px] text-slate-400 mt-0.5">{newBody.length} characters (min 20)</p>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button type="submit" className="flex-1 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm">
                  Publish Announcement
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
