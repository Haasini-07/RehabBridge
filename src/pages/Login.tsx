import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { listDemoAccounts } from '../lib/db';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleLogin(loginEmail: string) {
    setBusy(true);
    setError(null);
    const user = await login(loginEmail);
    setBusy(false);
    if (!user) {
      setError('No account found for that email. Try one of the demo accounts below.');
      return;
    }
    navigate(user.role === 'patient' ? '/patient' : '/physio');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-teal-50/50 px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500 text-white">
            <Activity size={26} />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink-900">RehabBridge</h1>
          <p className="mt-1 text-sm text-ink-500">Camera-guided rehabilitation, at home.</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin(email);
          }}
          className="rounded-xl2 border border-teal-100 bg-white p-5 shadow-card"
        >
          <label className="mb-1.5 block text-sm font-medium text-ink-700">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mb-3 w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
          />
          {error && <p className="mb-3 text-sm text-orange-600">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-500 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-600 disabled:opacity-60"
          >
            Continue <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-6">
          <p className="mb-2 text-center text-xs font-medium uppercase tracking-wide text-ink-300">
            Demo accounts
          </p>
          <div className="space-y-2">
            {listDemoAccounts().map((acc) => (
              <button
                key={acc.id}
                onClick={() => handleLogin(acc.email)}
                className="flex w-full items-center justify-between rounded-lg border border-teal-100 bg-white px-3.5 py-2.5 text-left text-sm hover:border-teal-300"
              >
                <span>
                  <span className="font-medium text-ink-900">{acc.name}</span>{' '}
                  <span className="text-ink-300">· {acc.role === 'patient' ? 'Patient' : 'Physiotherapist'}</span>
                </span>
                <span className="text-ink-300">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
