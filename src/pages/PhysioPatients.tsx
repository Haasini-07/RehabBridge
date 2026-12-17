import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, User } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getPatientsForPhysio, getAllReportsForPhysio } from '../lib/db';
import type { AppUser, SessionReport } from '../types';

export function PhysioPatients() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<AppUser[]>([]);
  const [reports, setReports] = useState<SessionReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getPatientsForPhysio(user.id), getAllReportsForPhysio(user.id)]).then(([p, r]) => {
      setPatients(p);
      setReports(r);
      setLoading(false);
    });
  }, [user]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Patients</h1>
        <p className="text-sm text-ink-500">Select a patient to review their rehabilitation progress.</p>
      </div>

      {loading && <p className="text-ink-500">Loading…</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        {patients.map((p) => {
          const own = reports.filter((r) => r.patientId === p.id);
          const daysActive = new Set(own.map((r) => new Date(r.date).toDateString())).size;
          const needingAttention = own.filter((r) => r.formScore < 70).length;
          return (
            <button
              key={p.id}
              onClick={() => navigate(`/physio/patient/${p.id}`)}
              className="flex items-center gap-4 rounded-xl2 border border-teal-100 bg-white p-4 text-left shadow-card hover:border-teal-300"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-600">
                <User size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink-900">{p.name}</p>
                <p className="truncate text-sm text-ink-500">{p.condition}</p>
                <p className="mt-1 text-xs text-ink-300">
                  {own.length} sessions · {daysActive} days active
                  {needingAttention > 0 && (
                    <span className="ml-1.5 text-orange-600">· {needingAttention} need attention</span>
                  )}
                </p>
              </div>
              <ChevronRight size={18} className="shrink-0 text-ink-300" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
