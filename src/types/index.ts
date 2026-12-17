// ===== Domain types (mirror the Supabase schema in supabase/schema.sql) =====

export type UserRole = 'patient' | 'physio';

export interface AppUser {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  // Only relevant for patients
  condition?: string;
  physioId?: string;
}

export type ExerciseId = 'squat' | 'knee_extension' | 'bicep_curl';

export interface ExerciseDefinition {
  id: ExerciseId;
  name: string;
  description: string;
  targetJoint: string;
}

export interface ExercisePrescription {
  id: string;
  patientId: string;
  physioId: string;
  exerciseId: ExerciseId;
  sets: number;
  reps: number;
  // For hold-based exercises reps represents seconds held; holdSeconds set when relevant
  holdSeconds?: number;
  frequency: string; // e.g. "Daily", "3x / week"
  instructions?: string;
  createdAt: string;
}

export type MovementIssue =
  | 'knee_valgus'
  | 'insufficient_depth'
  | 'too_fast'
  | 'incomplete_range'
  | 'excessive_compensation'
  | 'unstable_torso';

export interface RepRecord {
  index: number;
  correct: boolean;
  issues: MovementIssue[];
  peakAngle: number;
  durationMs: number;
}

export interface SetRecord {
  index: number;
  reps: RepRecord[];
}

export interface SessionReport {
  id: string;
  patientId: string;
  prescriptionId: string;
  exerciseId: ExerciseId;
  date: string;
  durationSeconds: number;
  targetSets: number;
  targetReps: number;
  completedSets: number;
  completedReps: number;
  correctReps: number;
  incorrectReps: number;
  formScore: number; // 0-100
  issuesDetected: MovementIssue[];
  feedbackGiven: string[];
  summary: string;
  sets: SetRecord[];
}

export const ISSUE_LABELS: Record<MovementIssue, string> = {
  knee_valgus: 'Knees moved inward during some repetitions',
  insufficient_depth: 'Some repetitions did not reach the required depth',
  too_fast: 'Movement was performed too quickly to control form',
  incomplete_range: 'Full range of motion was not completed',
  excessive_compensation: 'Compensation movement detected (leaning / swinging)',
  unstable_torso: 'Torso was not kept stable during the movement',
};

export const ISSUE_FEEDBACK: Record<MovementIssue, string> = {
  knee_valgus: 'Maintain knee alignment',
  insufficient_depth: 'Try to reach the correct depth',
  too_fast: 'Slow down',
  incomplete_range: 'Complete the full range of motion',
  excessive_compensation: 'Avoid swinging — control the movement',
  unstable_torso: 'Keep your back straight',
};
