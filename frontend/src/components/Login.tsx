// src/components/Login.tsx

import React, { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { Shield, Mail, Lock, Loader2, AlertCircle, KeyRound } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, mustReset, changePassword, logout } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      await changePassword(newPassword);
    } catch (err: any) {
      setError(err.message || 'Failed to update password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 relative overflow-hidden font-sans">
      {/* Decorative background glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/30 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-900/30 blur-[120px] pointer-events-none" />

      {mustReset ? (
        /* Reset Password Card */
        <div className="w-full max-w-md mx-4 p-8 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-slate-800 shadow-2xl relative z-10 animate-fade-in">
          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="p-3 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-2xl shadow-lg shadow-orange-500/20 mb-4 animate-pulse">
              <KeyRound className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-display font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent tracking-tight">
              Reset Password
            </h1>
            <p className="text-[10px] text-amber-400 mt-2 font-bold uppercase tracking-wider bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
              Mandatory Security Update
            </p>
            <p className="text-xxs text-slate-400 mt-4 text-center leading-relaxed max-w-xs">
              You are logged in using temporary default credentials. To secure your account, you must create a new private password before proceeding.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start space-x-3 text-red-400 text-sm animate-shake">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Password Reset Form */}
          <form onSubmit={handleResetSubmit} className="space-y-5">
            {/* New Password Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password (min 6 chars)"
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/40 border border-slate-700/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 text-slate-200 transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Confirm Password Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/40 border border-slate-700/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 text-slate-200 transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all active:scale-[0.98] shadow-lg shadow-orange-600/20 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Save & Continue to Portal</span>
              )}
            </button>

            {/* Cancel/Logout */}
            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 text-xs text-slate-400 hover:text-slate-200 font-semibold transition-colors border border-slate-800 rounded-xl hover:bg-slate-800/30"
            >
              Cancel and Log Out
            </button>
          </form>

          {/* Footer info */}
          <div className="mt-6 text-center text-slate-600 text-xxs tracking-normal leading-relaxed">
            Creating a unique, strong password ensures compliance with enterprise security protocols.
          </div>
        </div>
      ) : (
        /* Login Card */
        <div className="w-full max-w-md mx-4 p-8 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-slate-800 shadow-2xl relative z-10 animate-fade-in">
          {/* Brand/Logo Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="p-3 bg-gradient-to-tr from-indigo-500 to-violet-500 rounded-2xl shadow-lg shadow-indigo-500/20 mb-4 animate-pulse">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-display font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent tracking-tight">
              Vortex HRMS
            </h1>
            <p className="text-sm text-slate-400 mt-2 font-medium">
              Enterprise Security Portal
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start space-x-3 text-red-400 text-sm animate-shake">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Work Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@vortex.com"
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/40 border border-slate-700/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-200 transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Security Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/40 border border-slate-700/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-200 transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Actions / Remember Me */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center space-x-2 text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded bg-slate-800 border-slate-700 text-indigo-500 focus:ring-indigo-500/30"
                />
                <span>Remember this session</span>
              </label>
              <a href="#" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                Reset Key?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all active:scale-[0.98] shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Authenticating Portal...</span>
                </>
              ) : (
                <span>Authorize Access</span>
              )}
            </button>
          </form>

          {/* Footer info */}
          <div className="mt-8 text-center text-slate-600 text-xxs tracking-normal leading-relaxed">
            Authorized personnel only. All access logs are recorded and monitored under audit policy ISO/IEC 27001.
          </div>
        </div>
      )}
    </div>
  );
};
