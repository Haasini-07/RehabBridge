import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Users, LogOut, Activity, ClipboardPlus } from 'lucide-react';
import { useAuth } from '../lib/auth';

const NAV = [
  { to: '/physio', label: 'Patients', icon: Users, end: true },
  { to: '/physio/assign', label: 'Assign Exercise', icon: ClipboardPlus },
];

export function PhysioLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-teal-50/40">
      <header className="sticky top-0 z-10 border-b border-teal-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500 text-white">
              <Activity size={18} />
            </div>
            <span className="font-display text-lg font-bold text-ink-900">RehabBridge</span>
            <span className="ml-2 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-medium text-teal-700">
              Clinician
            </span>
          </div>

          <nav className="flex items-center gap-1">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
                    isActive ? 'bg-teal-500 text-white' : 'text-ink-500 hover:bg-teal-50'
                  }`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-ink-500 hover:bg-teal-50 hover:text-ink-700"
          >
            <LogOut size={16} />
            {user?.name.split(' ')[0]}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
