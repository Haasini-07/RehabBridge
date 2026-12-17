import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import { getSessionReportsForPatient } from '../lib/db';
import type { SessionReport } from '../types';
import { EXERCISE_DEFINITIONS } from '../exerciseAnalyzers';

export function ExerciseHistory() {
  const { user } = useAuth();
  const [reports, setReports] = useState<SessionReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getSessionReportsForPatient(user.id).then((r) => {
      setReports(r);
      setLoading(false);
    });
  }, [user]);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-ink-900">Exercise History</h1>
      {loading && <p className="text-ink-500">Loading…</p>}
      {!loading && reports.length === 0 && (
        <p className="text-ink-500">No sessions yet — complete an exercise to see it here.</p>
      )}
      <div className="space-y-2.5">
        {reports.map((r) => (
          <div key={r.id} className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <p className="font-medium text-ink-900">{EXERCISE_DEFINITIONS[r.exerciseId].name}</p>
              <p className="text-xs text-ink-300">{new Date(r.date).toLocaleDateString()}</p>
            </div>
            <p className="mt-1 text-sm text-ink-500">
              {r.completedSets} × {r.targetReps} · {r.correctReps}/{r.completedReps} correct ·{' '}
              <span className="font-medium text-teal-600">{r.formScore}% form</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
