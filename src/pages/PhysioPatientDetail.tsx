import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getPatientsForPhysio, getSessionReportsForPatient } from '../lib/db';
import type { AppUser, ExerciseId, SessionReport } from '../types';
import { EXERCISE_DEFINITIONS } from '../exerciseAnalyzers';
import { issueLabel } from '../lib/reportGenerator';

function formLabel(score: number): { label: string; className: string } {
  if (score >= 85) return { label: 'Good', className: 'text-teal-600 bg-teal-50' };
  if (score >= 65) return { label: 'Moderate', className: 'text-amber-600 bg-amber-50' };
  return { label: 'Needs Attention', className: 'text-orange-600 bg-orange-50' };
}

export function PhysioPatientDetail() {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<AppUser | null>(null);
  const [reports, setReports] = useState<SessionReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !patientId) return;
    Promise.all([getPatientsForPhysio(user.id), getSessionReportsForPatient(patientId)]).then(
      ([patients, r]) => {
        setPatient(patients.find((p) => p.id === patientId) ?? null);
        setReports(r);
        setLoading(false);
      }
    );
  }, [user, patientId]);

  if (loading) return <p className="text-ink-500">Loading patient report…</p>;
  if (!patient) return <p className="text-ink-500">Patient not found.</p>;

  const daysActive = new Set(reports.map((r) => new Date(r.date).toDateString())).size;
  const exercisesCompleted = reports.reduce((sum, r) => sum + r.completedReps, 0);
  const exercisesCorrect = reports.reduce((sum, r) => sum + r.correctReps, 0);
  const needingAttention = reports.filter((r) => r.formScore < 65).length;

  const byExercise = new Map<ExerciseId, SessionReport[]>();
  for (const r of reports) {
    const list = byExercise.get(r.exerciseId) ?? [];
    list.push(r);
    byExercise.set(r.exerciseId, list);
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/physio')}
        className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-700"
      >
        <ArrowLeft size={16} /> All patients
      </button>

      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Patient: {patient.name}</h1>
        <p className="text-sm text-ink-500">Rehabilitation: {patient.condition}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Days active" value={daysActive} />
        <Stat label="Exercises completed" value={exercisesCompleted} />
        <Stat label="Performed correctly" value={exercisesCorrect} accent />
        <Stat label="Needing attention" value={needingAttention} warn={needingAttention > 0} />
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold text-ink-900">Exercise breakdown</h2>
        {reports.length === 0 && <p className="text-ink-500">No sessions recorded yet.</p>}
        <div className="space-y-3">
          {Array.from(byExercise.entries()).map(([exerciseId, list]) => {
            const totalReps = list.reduce((s, r) => s + r.completedReps, 0);
            const totalTarget = list.reduce((s, r) => s + r.targetReps * r.targetSets, 0);
            const avgScore = Math.round(list.reduce((s, r) => s + r.formScore, 0) / list.length);
            const { label, className } = formLabel(avgScore);
            const issueTally = new Map<string, number>();
            for (const r of list) {
              for (const issue of r.issuesDetected) {
                issueTally.set(issue, (issueTally.get(issue) ?? 0) + 1);
              }
            }
            const topIssue = Array.from(issueTally.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];

            return (
              <div key={exerciseId} className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-ink-900">{EXERCISE_DEFINITIONS[exerciseId].name}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{label}</span>
                </div>
                <p className="mt-1 text-sm text-ink-500">
                  Completed: {totalReps}/{totalTarget} · {list.length} session{list.length > 1 ? 's' : ''}
                </p>
                {topIssue && <p className="mt-1 text-sm text-orange-600">Issue: {issueLabel(topIssue)}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
  warn,
}: {
  label: string;
  value: number;
  accent?: boolean;
  warn?: boolean;
}) {
  return (
    <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
      <p
        className={`text-2xl font-bold ${
          warn ? 'text-orange-600' : accent ? 'text-teal-600' : 'text-ink-900'
        }`}
      >
        {value}
      </p>
      <p className="text-sm text-ink-500">{label}</p>
    </div>
  );
}
