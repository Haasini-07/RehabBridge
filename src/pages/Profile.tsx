import { useAuth } from '../lib/auth';
import { User } from 'lucide-react';

export function Profile() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-ink-900">Profile</h1>
      <div className="flex items-center gap-4 rounded-xl2 border border-teal-100 bg-white p-5 shadow-card">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-100 text-teal-600">
          <User size={26} />
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-ink-900">{user.name}</p>
          <p className="text-sm text-ink-500">{user.email}</p>
        </div>
      </div>
      <div className="rounded-xl2 border border-teal-100 bg-white p-5 shadow-card">
        <p className="text-xs uppercase tracking-wide text-ink-300">Rehabilitation plan</p>
        <p className="mt-1 text-ink-900">{user.condition}</p>
      </div>
    </div>
  );
}
