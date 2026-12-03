import { ArrowLeft, KeyRound, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { SGO_LOGO_URL } from '../../components/public/PublicHeader';
import { useApp } from '../../context/AppContext';

export function AdminLoginPage() {
  const { authStatus, setAdminSession, navigate } = useApp();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFirstRun = authStatus.loaded && authStatus.needsSetup;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isFirstRun && password !== confirmPassword) {
      setError('Password confirmation does not match.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isFirstRun ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { token?: string; username?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setAdminSession(data.token, data.username || username.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#081B33] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-[#CFA355] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Public Website</span>
          </button>
        </div>

        <div className="bg-[#FBF9F4] border border-[#CFA355]/40 rounded-2xl p-8 shadow-2xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <img
              src={SGO_LOGO_URL}
              alt="Sterling Group Overseas Logo"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border-2 border-[#CFA355]"
            />
            <div>
              <div className="text-[11px] font-bold tracking-[0.18em] text-[#A67C35]">
                STERLING ERP
              </div>
              <h1 className="font-display text-xl font-bold text-[#0B2240] mt-0.5">
                {isFirstRun ? 'Claim Back-Office Administrator' : 'Business Management Sign In'}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {isFirstRun
                  ? 'First-run setup: create your administrator username and password to unlock catalog management.'
                  : 'Authorized Sterling Group Overseas catalog administration'}
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {!authStatus.loaded ? (
            <div className="py-6 text-center text-xs text-slate-500">
              Verifying security configuration...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-semibold text-[#0B2240] mb-1.5"
                >
                  Administrator Username
                </label>
                <div className="relative">
                  <ShieldCheck
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-username"
                    type="text"
                    required
                    minLength={3}
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#0B2240] mb-1.5"
                >
                  Password {isFirstRun && '(min. 8 characters)'}
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    type="password"
                    required
                    minLength={isFirstRun ? 8 : 1}
                    autoComplete={isFirstRun ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                  />
                </div>
              </div>

              {isFirstRun && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-semibold text-[#0B2240] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-password-confirm"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-sm font-bold hover:brightness-105 disabled:opacity-50 transition-all"
              >
                {isFirstRun ? (
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Lock className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {submitting
                    ? 'Authenticating...'
                    : isFirstRun
                      ? 'Create Admin Account & Enter'
                      : 'Sign In to Sterling ERP'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
