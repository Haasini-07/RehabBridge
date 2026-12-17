import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, History, User, LogOut, Activity } from 'lucide-react';
import { useAuth } from '../lib/auth';

const NAV = [
  { to: '/patient', label: 'Home', icon: Home, end: true },
  { to: '/patient/exercises', label: "Today", icon: Dumbbell },
  { to: '/patient/history', label: 'History', icon: History },
  { to: '/patient/profile', label: 'Profile', icon: User },
];

export function PatientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-teal-50/40">
      <header className="sticky top-0 z-10 border-b border-teal-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500 text-white">
              <Activity size={18} />
            </div>
            <span className="font-display text-lg font-bold text-ink-900">RehabBridge</span>
          </div>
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

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-6">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-teal-100 bg-white">
        <div className="mx-auto flex max-w-3xl justify-around px-2 py-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-lg px-4 py-1.5 text-xs font-medium ${
                  isActive ? 'text-teal-600' : 'text-ink-300'
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
