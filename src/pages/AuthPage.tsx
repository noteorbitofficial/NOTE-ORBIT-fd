import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services';
import { isSupabaseConfigured } from '../lib/supabase';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthPage({ defaultMode = 'login' }: { defaultMode?: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { login, register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/account';

  useDocumentMeta({
    title:
      mode === 'register'
        ? 'Create Account — NOTEORBIT'
        : mode === 'forgot'
          ? 'Reset Password — NOTEORBIT'
          : 'Sign In — NOTEORBIT',
    description: 'Access your NOTEORBIT orders, profile, reviews, and personal digital library.',
    canonicalPath: mode === 'register' ? '/register' : '/login',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);

    try {
      if (mode === 'forgot') {
        const res = await authService.requestPasswordReset(email);
        setInfo(res.message);
        notify('Password reset instructions processed.', 'info');
      } else if (mode === 'register') {
        const res = await register({ fullName, email, password, phone });
        if (res.requiresVerification) {
          setInfo('Account created! Check your email inbox to verify your address before signing in.');
          setMode('login');
        } else {
          notify(`Welcome to NOTEORBIT, ${res.profile.fullName}.`, 'success');
          navigate(from, { replace: true });
        }
      } else {
        const profile = await login(email, password);
        notify(`Welcome back, ${profile.fullName}.`, 'success');
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6 lg:py-20">
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-8">
        <p className="text-xs font-medium text-[#2563EB] dark:text-[#14B8A6]">Customer Account</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[#172554] dark:text-white">
          {mode === 'register'
            ? 'Create your library'
            : mode === 'forgot'
              ? 'Forgot password'
              : 'Sign in'}
        </h1>
        <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
          {mode === 'register'
            ? 'Keep all your purchased eBooks, receipts, and downloads in one place.'
            : mode === 'forgot'
              ? 'Enter your account email and we will send recovery instructions.'
              : 'Access your orders, digital downloads, and saved reviews.'}
        </p>

        {!isSupabaseConfigured && mode === 'login' && (
          <div className="mt-5 rounded-md border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] p-3 text-xs text-[#475569] dark:text-slate-300">
            Preview demo account:{' '}
            <button
              type="button"
              onClick={() => {
                setEmail('reader@noteorbit.com');
                setPassword('noteorbit123');
              }}
              className="font-mono font-medium text-[#2563EB] dark:text-[#60A5FA] underline"
            >
              reader@noteorbit.com
            </button>{' '}
            / <span className="font-mono">noteorbit123</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-[#475569] dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#475569] dark:text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-phone" className="block text-xs font-medium text-[#475569] dark:text-slate-300 mb-1.5">
                Phone Number (Optional)
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          )}

          {mode !== 'forgot' && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="auth-password" className="text-xs font-medium text-[#475569] dark:text-slate-300">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('forgot');
                    }}
                    className="text-xs text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          )}
          {info && (
            <p className="text-xs text-[#0F766E] dark:text-[#5EEAD4]" role="status">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors"
          >
            {busy
              ? 'Please wait...'
              : mode === 'register'
                ? 'Create Account'
                : mode === 'forgot'
                  ? 'Send Reset Link'
                  : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-5 text-center text-xs text-[#64748B] dark:text-slate-400">
          {mode === 'login' ? (
            <>
              New to NOTEORBIT?{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('register');
                }}
                className="font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('login');
                }}
                className="font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-[#64748B] dark:text-slate-400">
        Need help? <Link to="/contact" className="underline hover:text-[#0F172A] dark:hover:text-white">Contact Support</Link>
      </p>
    </div>
  );
}
