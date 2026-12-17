import type { AnalyzerResult } from '../exerciseAnalyzers/types';
import { ISSUE_FEEDBACK, ISSUE_LABELS } from '../types';
import type { ExercisePrescription, SessionReport } from '../types';

export function buildSessionReport(
  prescription: ExercisePrescription,
  patientId: string,
  analyzerResult: AnalyzerResult,
  durationSeconds: number
): SessionReport {
  const reps = analyzerResult.reps;
  const correctReps = reps.filter((r) => r.correct).length;
  const incorrectReps = reps.length - correctReps;
  const completedSets = Math.ceil(reps.length / prescription.reps) || 0;
  const formScore = reps.length > 0 ? Math.round((correctReps / reps.length) * 100) : 0;

  const issuesDetected = analyzerResult.issuesDetected;
  const feedbackGiven = Array.from(new Set(analyzerResult.feedbackLog));

  const sets = Array.from({ length: completedSets }).map((_, setIdx) => {
    const start = setIdx * prescription.reps;
    const end = start + prescription.reps;
    return { index: setIdx + 1, reps: reps.slice(start, end) };
  });

  let summary: string;
  if (reps.length === 0) {
    summary = 'No repetitions were detected during this session.';
  } else if (formScore >= 90) {
    summary = 'Excellent session — form was consistent and controlled throughout.';
  } else if (formScore >= 70) {
    summary = 'Good session with some form issues to keep an eye on.';
  } else {
    summary = 'Session completed, but form broke down frequently — review technique next visit.';
  }

  return {
    id: `session-${crypto.randomUUID()}`,
    patientId,
    prescriptionId: prescription.id,
    exerciseId: prescription.exerciseId,
    date: new Date().toISOString(),
    durationSeconds,
    targetSets: prescription.sets,
    targetReps: prescription.reps,
    completedSets,
    completedReps: reps.length,
    correctReps,
    incorrectReps,
    formScore,
    issuesDetected,
    feedbackGiven,
    summary,
    sets,
  };
}

export function issueLabel(issue: string): string {
  return (ISSUE_LABELS as Record<string, string>)[issue] ?? issue;
}

export function issueFeedback(issue: string): string {
  return (ISSUE_FEEDBACK as Record<string, string>)[issue] ?? issue;
}
