import { supabase, isSupabaseConfigured } from './supabaseClient';
import { MOCK_USERS, MOCK_PRESCRIPTIONS } from './mockData';
import type { AppUser, ExercisePrescription, SessionReport } from '../types';

const LS_KEYS = {
  prescriptions: 'rb_prescriptions',
  reports: 'rb_reports',
  session: 'rb_session_user',
};

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeeded() {
  if (!localStorage.getItem(LS_KEYS.prescriptions)) {
    writeLS(LS_KEYS.prescriptions, MOCK_PRESCRIPTIONS);
  }
  if (!localStorage.getItem(LS_KEYS.reports)) {
    writeLS<SessionReport[]>(LS_KEYS.reports, []);
  }
}

// ===================== Row <-> domain-type mappers (Supabase is snake_case) =====================

/* eslint-disable @typescript-eslint/no-explicit-any */
function rowToProfile(row: any): AppUser {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    email: row.email,
    condition: row.condition ?? undefined,
    physioId: row.physio_id ?? undefined,
  };
}

function rowToPrescription(row: any): ExercisePrescription {
  return {
    id: row.id,
    patientId: row.patient_id,
    physioId: row.physio_id,
    exerciseId: row.exercise_id,
    sets: row.sets,
    reps: row.reps,
    frequency: row.frequency,
    instructions: row.instructions ?? undefined,
    createdAt: row.created_at,
  };
}

function rowToReport(row: any): SessionReport {
  return {
    id: row.id,
    patientId: row.patient_id,
    prescriptionId: row.prescription_id,
    exerciseId: row.exercise_id,
    date: row.date,
    durationSeconds: row.duration_seconds,
    targetSets: row.target_sets,
    targetReps: row.target_reps,
    completedSets: row.completed_sets,
    completedReps: row.completed_reps,
    correctReps: row.correct_reps,
    incorrectReps: row.incorrect_reps,
    formScore: row.form_score,
    issuesDetected: row.issues_detected ?? [],
    feedbackGiven: row.feedback_given ?? [],
    summary: row.summary,
    sets: row.sets_detail ?? [],
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ===================== Auth (simplified for demo) =====================

/** Demo auth: no passwords — pick a seeded user by email. Swap for
 *  supabase.auth.signInWithPassword(...) once real accounts exist. */
export async function login(email: string): Promise<AppUser | null> {
  const user = MOCK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  if (user) writeLS(LS_KEYS.session, user.id);
  return user;
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const id = readLS<string | null>(LS_KEYS.session, null);
  if (!id) return null;
  return MOCK_USERS.find((u) => u.id === id) ?? null;
}

export function logout() {
  localStorage.removeItem(LS_KEYS.session);
}

export function listDemoAccounts(): AppUser[] {
  return MOCK_USERS;
}

// ===================== Prescriptions =====================

export async function getPrescriptionsForPatient(patientId: string): Promise<ExercisePrescription[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('exercise_prescriptions')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(rowToPrescription);
  }
  ensureSeeded();
  const all = readLS<ExercisePrescription[]>(LS_KEYS.prescriptions, MOCK_PRESCRIPTIONS);
  return all.filter((p) => p.patientId === patientId);
}

export async function getPatientsForPhysio(physioId: string): Promise<AppUser[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('profiles').select('*').eq('physio_id', physioId);
    if (error) throw error;
    return (data ?? []).map(rowToProfile);
  }
  return MOCK_USERS.filter((u) => u.role === 'patient' && u.physioId === physioId);
}

export async function assignPrescription(
  rx: Omit<ExercisePrescription, 'id' | 'createdAt'>
): Promise<ExercisePrescription> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('exercise_prescriptions')
      .insert({
        patient_id: rx.patientId,
        physio_id: rx.physioId,
        exercise_id: rx.exerciseId,
        sets: rx.sets,
        reps: rx.reps,
        frequency: rx.frequency,
        instructions: rx.instructions ?? null,
      })
      .select()
      .single();
    if (error) throw error;
    return rowToPrescription(data);
  }
  ensureSeeded();
  const created: ExercisePrescription = {
    ...rx,
    id: `rx-${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
  };
  const all = readLS<ExercisePrescription[]>(LS_KEYS.prescriptions, []);
  all.unshift(created);
  writeLS(LS_KEYS.prescriptions, all);
  return created;
}

// ===================== Session reports =====================

export async function saveSessionReport(report: SessionReport): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('session_reports').insert({
      patient_id: report.patientId,
      prescription_id: report.prescriptionId,
      exercise_id: report.exerciseId,
      date: report.date,
      duration_seconds: report.durationSeconds,
      target_sets: report.targetSets,
      target_reps: report.targetReps,
      completed_sets: report.completedSets,
      completed_reps: report.completedReps,
      correct_reps: report.correctReps,
      incorrect_reps: report.incorrectReps,
      form_score: report.formScore,
      issues_detected: report.issuesDetected,
      feedback_given: report.feedbackGiven,
      summary: report.summary,
      sets_detail: report.sets,
    });
    if (error) throw error;
    return;
  }
  ensureSeeded();
  const all = readLS<SessionReport[]>(LS_KEYS.reports, []);
  all.unshift(report);
  writeLS(LS_KEYS.reports, all);
}

export async function getSessionReportsForPatient(patientId: string): Promise<SessionReport[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('session_reports')
      .select('*')
      .eq('patient_id', patientId)
      .order('date', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(rowToReport);
  }
  ensureSeeded();
  const all = readLS<SessionReport[]>(LS_KEYS.reports, []);
  return all.filter((r) => r.patientId === patientId);
}

export async function getAllReportsForPhysio(physioId: string): Promise<SessionReport[]> {
  const patients = await getPatientsForPhysio(physioId);
  const ids = new Set(patients.map((p) => p.id));
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('session_reports')
      .select('*')
      .in('patient_id', Array.from(ids))
      .order('date', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(rowToReport);
  }
  ensureSeeded();
  const all = readLS<SessionReport[]>(LS_KEYS.reports, []);
  return all.filter((r) => ids.has(r.patientId));
}
