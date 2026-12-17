import type { AppUser, ExercisePrescription } from '../types';

export const MOCK_USERS: AppUser[] = [
  {
    id: 'patient-1',
    name: 'Rahul Sharma',
    role: 'patient',
    email: 'rahul@example.com',
    condition: 'Knee Recovery (post ACL surgery)',
    physioId: 'physio-1',
  },
  {
    id: 'patient-2',
    name: 'Anita Desai',
    role: 'patient',
    email: 'anita@example.com',
    condition: 'Shoulder & Arm Rehabilitation',
    physioId: 'physio-1',
  },
  {
    id: 'physio-1',
    name: 'Dr. Meera Nair',
    role: 'physio',
    email: 'meera@rehabbridge.app',
  },
];

export const MOCK_PRESCRIPTIONS: ExercisePrescription[] = [
  {
    id: 'rx-1',
    patientId: 'patient-1',
    physioId: 'physio-1',
    exerciseId: 'knee_extension',
    sets: 3,
    reps: 10,
    frequency: 'Daily',
    instructions: 'Keep motion slow and controlled. Hold at full extension for a second.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
  {
    id: 'rx-2',
    patientId: 'patient-1',
    physioId: 'physio-1',
    exerciseId: 'squat',
    sets: 2,
    reps: 10,
    frequency: '3x / week',
    instructions: 'Only go as deep as comfortable. Stop if you feel sharp pain.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
  {
    id: 'rx-3',
    patientId: 'patient-2',
    physioId: 'physio-1',
    exerciseId: 'bicep_curl',
    sets: 3,
    reps: 12,
    frequency: 'Daily',
    instructions: 'Use a light resistance band. Keep elbows tucked in.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
];
