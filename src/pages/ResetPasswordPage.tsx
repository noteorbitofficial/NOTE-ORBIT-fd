import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services';
import { useToast } from '../context/ToastContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function ResetPasswordPage() {
  useDocumentMeta({
    title: 'Set New Password — NOTEORBIT',
    description: 'Update your NOTEORBIT customer account password.',
    canonicalPath: '/reset-password',
  });

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { notify } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await authService.updatePassword(password);
      notify('Password updated successfully.', 'success');
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-8">
        <h1 className="font-display text-3xl font-semibold text-[#172554] dark:text-white">
          Set New Password
        </h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="new-pw" className="block text-xs font-medium mb-1.5">
              New Password
            </label>
            <input
              id="new-pw"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="confirm-pw" className="block text-xs font-medium mb-1.5">
              Confirm Password
            </label>
            <input
              id="confirm-pw"
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
            />
          </div>
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
          >
            {busy ? 'Saving...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
