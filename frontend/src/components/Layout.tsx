import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { useAudits } from '../context/AuditContext';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  Users,
  Clock,
  CalendarDays,
  Coins,
  LifeBuoy,
  FileText,
  Package,
  ShieldCheck,
  Settings,
  Bell,
  Search,
  ChevronDown,
  Sun,
  Moon,
  Database,
  User,
  LogOut,
  Building,
  Menu,
  X,
  Megaphone
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const {
    companies,
    selectedCompany,
    setSelectedCompany,
    currentRole,
    setCurrentRole,
    currentUser,
    logout
  } = useSession();

  const { auditLogs } = useAudits();
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);
  const [showCompanyMenu, setShowCompanyMenu] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Define sidebar navigation items based on current user role permissions
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['Super Admin', 'HR Admin', 'Payroll Admin', 'HOD', 'Reporting Manager', 'Employee', 'IT Admin'] },
    { id: 'onboarding', name: 'Onboarding', icon: UserCheck, roles: ['Super Admin', 'HR Admin'] },
    { id: 'employees', name: 'Employee Master', icon: Users, roles: ['Super Admin', 'HR Admin', 'HOD', 'Reporting Manager'] },
    { id: 'attendance', name: 'Attendance & Roster', icon: Clock, roles: ['Super Admin', 'HR Admin', 'HOD', 'Reporting Manager', 'Employee'] },
    { id: 'leaves', name: 'Leaves Policy', icon: CalendarDays, roles: ['Super Admin', 'HR Admin', 'HOD', 'Reporting Manager', 'Employee'] },
    { id: 'payroll', name: 'Payroll Engine', icon: Coins, roles: ['Super Admin', 'Payroll Admin', 'HR Admin', 'Employee'] },
    { id: 'helpdesk', name: 'IT/HR Helpdesk', icon: LifeBuoy, roles: ['Super Admin', 'HR Admin', 'Employee', 'IT Admin'] },
    { id: 'letters', name: 'HR Letters', icon: FileText, roles: ['Super Admin', 'HR Admin', 'Employee'] },
    { id: 'assets', name: 'Asset Directory', icon: Package, roles: ['Super Admin', 'HR Admin', 'Employee', 'IT Admin'] },
    { id: 'compliance', name: 'Compliance & Logs', icon: ShieldCheck, roles: ['Super Admin', 'HR Admin', 'Payroll Admin'] },
    { id: 'communication', name: 'Communication Hub', icon: Megaphone, roles: ['Super Admin', 'HR Admin', 'HOD', 'Reporting Manager', 'Employee', 'IT Admin', 'Payroll Admin'] },
    { id: 'settings', name: 'Configs Setup', icon: Settings, roles: ['Super Admin', 'HR Admin'] },
  ];

  const visibleMenuItems = menuItems.filter(item => item.roles.includes(currentRole));

  // Switcher themes mapped
  const accentHues = {
    indigo: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/60',
    emerald: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60',
    amber: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60',
  }[selectedCompany.accentColor] || 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200';

  const accentButton = {
    indigo: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
    emerald: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500',
    amber: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500',
  }[selectedCompany.accentColor] || 'bg-indigo-600 hover:bg-indigo-700';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans">
      
      {/* 1. TOP HEADER NAVIGATION BAR */}
      <header className="sticky top-0 z-40 w-full h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 shadow-sm">
        
        {/* Left Side: Brand Logo and Company Swapper */}
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 -ml-2 rounded-lg md:hidden hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{selectedCompany.logo}</span>
            <div className="hidden sm:block font-display font-bold text-lg bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              {selectedCompany.name}
            </div>
          </div>

          {/* Company Switcher Dropdown / Static Tenant Badge */}
          <div className="relative">
            {currentRole === 'Super Admin' ? (
              <button
                onClick={() => setShowCompanyMenu(!showCompanyMenu)}
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all ${accentHues}`}
              >
                <span>{selectedCompany.code}</span>
                <ChevronDown size={12} />
              </button>
            ) : (
              <div
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${accentHues} select-none`}
              >
                <span>{selectedCompany.code} Tenant</span>
              </div>
            )}

            {currentRole === 'Super Admin' && showCompanyMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowCompanyMenu(false)} />
                <div className="absolute left-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-20 py-1 overflow-hidden animate-fade-in">
                  <div className="px-3 py-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Switch Business Tenant
                  </div>
                  {companies.map(c => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setSelectedCompany(c);
                        setShowCompanyMenu(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${c.id === selectedCompany.id ? 'font-semibold bg-slate-50 dark:bg-slate-800' : ''}`}
                    >
                      <span className="text-xl">{c.logo}</span>
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-700 dark:text-slate-200">{c.name}</span>
                        <span className="text-xxs text-slate-400 font-mono">{c.code} Corporate</span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Side: Global controls, Notifications, Dark mode, Role simulation */}
        <div className="flex items-center space-x-3">
          
          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            title="Toggle Light/Dark Mode"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Audit notifications feed */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors relative"
            >
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-20 py-2 animate-fade-in">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Recent Audit Logs</span>
                    <span className="text-xxs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-mono">LIVE FEED</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto px-2 py-1 space-y-1">
                    {auditLogs.slice(0, 5).map(log => (
                      <div key={log.id} className="p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xxs flex flex-col space-y-0.5 transition-colors">
                        <div className="flex justify-between items-center text-slate-400">
                          <span className="font-semibold text-brand-500 uppercase font-mono">{log.module}</span>
                          <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <span className="text-slate-600 dark:text-slate-300 leading-tight">{log.action}</span>
                        <span className="text-xxs text-slate-400 italic">By: {log.employeeName} ({log.employeeRole})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Profile Info Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800 focus:outline-none"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.firstName}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 object-cover shadow-sm"
              />
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {currentUser.firstName} {currentUser.lastName}
                </span>
                <span className="text-xxs text-slate-400 font-mono">
                  {currentUser.role}
                </span>
              </div>
              <ChevronDown size={14} className="text-slate-400 hidden lg:block" />
            </button>

            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowProfileMenu(false)} />
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-20 py-1 overflow-hidden animate-fade-in">
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs text-slate-400 font-mono">Active Session</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{currentUser.firstName} {currentUser.lastName}</p>
                    <p className="text-xxs text-slate-400">{currentUser.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      navigate('/dashboard');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-left text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <User size={16} />
                    <span>My Dashboard</span>
                  </button>
                   <button
                    onClick={() => {
                      logout();
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. MAIN CORE SECTION: LEFT SIDEBAR & VIEWPORT CONTAINER */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT SIDEBAR (Desktop/Large views) */}
        <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="px-3 py-2 text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            HRMS Modules
          </div>
          <nav className="flex-1 space-y-0.5 overflow-y-auto pr-1">
            {visibleMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = currentPath === `/${item.id}`;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(`/${item.id}`)}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? `bg-brand-500 text-white shadow-sm shadow-brand-500/20`
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* MOBILE SLIDE-OUT MENU */}
        {mobileMenuOpen && (
          <>
            <div className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm md:hidden" onClick={() => setMobileMenuOpen(false)} />
            <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-45 p-4 flex flex-col md:hidden animate-fade-in">
              <div className="px-3 py-2 text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                HRMS Modules
              </div>
              <nav className="flex-1 space-y-0.5 overflow-y-auto">
                {visibleMenuItems.map(item => {
                  const Icon = item.icon;
                  const isActive = currentPath === `/${item.id}`;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigate(`/${item.id}`);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-brand-500 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon size={18} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>
          </>
        )}

        {/* VIEWPORT PANEL */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 md:px-8 pb-20">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>

      {/* Clean Production Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-400 font-medium select-none">
        &copy; {new Date().getFullYear()} Vortex HRMS. All rights reserved. Secured with TLS & RBAC.
      </footer>
    </div>
  );
};
