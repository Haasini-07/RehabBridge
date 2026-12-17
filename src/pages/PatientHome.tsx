import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { getPrescriptionsForPatient, getSessionReportsForPatient } from '../lib/db';
import type { ExercisePrescription, SessionReport } from '../types';
import { ExerciseCard } from '../components/ExerciseCard';
import { EXERCISE_DEFINITIONS } from '../exerciseAnalyzers';

function isToday(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

export function PatientHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState<ExercisePrescription[]>([]);
  const [reports, setReports] = useState<SessionReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getPrescriptionsForPatient(user.id), getSessionReportsForPatient(user.id)]).then(
      ([rx, rp]) => {
        setPrescriptions(rx);
        setReports(rp);
        setLoading(false);
      }
    );
  }, [user]);

  if (loading) return <p className="text-ink-500">Loading today's plan…</p>;

  const completedToday = new Set(
    reports.filter((r) => isToday(r.date)).map((r) => r.prescriptionId)
  );
  const completedCount = prescriptions.filter((p) => completedToday.has(p.id)).length;
  const remaining = prescriptions.filter((p) => !completedToday.has(p.id));
  const mostRecent = reports[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Hi {user?.name.split(' ')[0]}</h1>
        <p className="text-sm text-ink-500">{user?.condition}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <p className="text-2xl font-bold text-teal-600">{completedCount}</p>
          <p className="text-sm text-ink-500">Completed today</p>
        </div>
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <p className="text-2xl font-bold text-ink-900">{remaining.length}</p>
          <p className="text-sm text-ink-500">Remaining today</p>
        </div>
      </div>

      {remaining.length > 0 && (
        <div>
          <h2 className="mb-2 font-display text-lg font-semibold text-ink-900">Up next</h2>
          <div className="space-y-2.5">
            {remaining.map((rx) => (
              <ExerciseCard
                key={rx.id}
                prescription={rx}
                onClick={() => navigate(`/patient/session/${rx.id}`)}
              />
            ))}
          </div>
        </div>
      )}

      {completedCount > 0 && (
        <div>
          <h2 className="mb-2 font-display text-lg font-semibold text-ink-900">Completed today</h2>
          <div className="space-y-2.5">
            {prescriptions
              .filter((p) => completedToday.has(p.id))
              .map((rx) => (
                <ExerciseCard key={rx.id} prescription={rx} done />
              ))}
          </div>
        </div>
      )}

      {mostRecent && (
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <h2 className="mb-2 font-display text-base font-semibold text-ink-900">Recent session</h2>
          <p className="text-sm text-ink-700">
            {EXERCISE_DEFINITIONS[mostRecent.exerciseId].name} · {mostRecent.completedReps} reps ·{' '}
            <span className="font-medium text-teal-600">{mostRecent.formScore}% form quality</span>
          </p>
          <p className="mt-1 text-sm text-ink-500">{mostRecent.summary}</p>
        </div>
      )}
    </div>
  );
}
