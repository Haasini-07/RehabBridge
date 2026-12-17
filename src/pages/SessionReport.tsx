import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CircleAlert } from 'lucide-react';
import type { SessionReport as SessionReportType } from '../types';
import { EXERCISE_DEFINITIONS } from '../exerciseAnalyzers';
import { issueFeedback, issueLabel } from '../lib/reportGenerator';
import { useAuth } from '../lib/auth';
import { getPrescriptionsForPatient } from '../lib/db';
import { useEffect, useState } from 'react';

export function SessionReport() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const report = (location.state as { report?: SessionReportType } | null)?.report;
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    if (!user) return;
    getPrescriptionsForPatient(user.id).then((rx) => setHasMore(rx.length > 1));
  }, [user]);

  if (!report) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-ink-500">No session report to show.</p>
        <button
          onClick={() => navigate('/patient')}
          className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to home
        </button>
      </div>
    );
  }

  const def = EXERCISE_DEFINITIONS[report.exerciseId];

  return (
    <div className="mx-auto max-w-lg space-y-5 py-6">
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-600">
          <CheckCircle2 size={26} />
        </div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Session Report</h1>
        <p className="text-sm text-ink-500">{def.name}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <p className="text-xs uppercase tracking-wide text-ink-300">Target</p>
          <p className="mt-1 text-lg font-semibold text-ink-900">
            {report.targetSets} × {report.targetReps}
          </p>
        </div>
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <p className="text-xs uppercase tracking-wide text-ink-300">Completed</p>
          <p className="mt-1 text-lg font-semibold text-ink-900">
            {report.completedSets} × {report.targetReps}
          </p>
        </div>
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <p className="text-xs uppercase tracking-wide text-ink-300">Correct repetitions</p>
          <p className="mt-1 text-lg font-semibold text-ink-900">
            {report.correctReps} / {report.completedReps}
          </p>
        </div>
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <p className="text-xs uppercase tracking-wide text-ink-300">Movement quality</p>
          <p className="mt-1 text-lg font-semibold text-teal-600">{report.formScore}%</p>
        </div>
      </div>

      {report.issuesDetected.length > 0 && (
        <div className="rounded-xl2 border border-orange-100 bg-orange-50/60 p-4">
          <p className="mb-2 flex items-center gap-1.5 font-medium text-orange-700">
            <CircleAlert size={16} /> Issues detected
          </p>
          <ul className="space-y-1 text-sm text-orange-800">
            {report.issuesDetected.map((issue) => (
              <li key={issue}>— {issueLabel(issue)}</li>
            ))}
          </ul>
        </div>
      )}

      {report.feedbackGiven.length > 0 && (
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <p className="mb-2 font-medium text-ink-900">Feedback given during session</p>
          <ul className="space-y-1 text-sm text-ink-700">
            {Array.from(new Set(report.feedbackGiven)).map((fb) => (
              <li key={fb}>— {fb}</li>
            ))}
          </ul>
        </div>
      )}

      {report.issuesDetected.length > 0 && (
        <div className="rounded-xl2 border border-teal-100 bg-white p-4 shadow-card">
          <p className="mb-2 font-medium text-ink-900">Suggested focus for next time</p>
          <ul className="space-y-1 text-sm text-ink-700">
            {Array.from(new Set(report.issuesDetected)).map((issue) => (
              <li key={issue}>— {issueFeedback(issue)}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-xl2 border border-teal-100 bg-teal-50/60 p-4">
        <p className="font-medium text-ink-900">Overall</p>
        <p className="mt-1 text-sm text-ink-700">{report.summary}</p>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={() => navigate('/patient/history')}
          className="flex-1 rounded-lg border border-teal-200 bg-white py-2.5 text-sm font-medium text-ink-700"
        >
          View history
        </button>
        <button
          onClick={() => navigate(hasMore ? '/patient/exercises' : '/patient')}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-500 py-2.5 text-sm font-semibold text-white"
        >
          {hasMore ? 'Next exercise' : 'Back to home'} <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
