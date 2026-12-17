import { useEffect, useState, type ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getPatientsForPhysio, assignPrescription } from '../lib/db';
import type { AppUser, ExerciseId } from '../types';
import { EXERCISE_DEFINITIONS } from '../exerciseAnalyzers';

const FREQUENCIES = ['Daily', '3x / week', '2x / week', 'Weekly'];

export function PhysioAssign() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<AppUser[]>([]);
  const [patientId, setPatientId] = useState('');
  const [exerciseId, setExerciseId] = useState<ExerciseId>('squat');
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  const [frequency, setFrequency] = useState(FREQUENCIES[0]);
  const [instructions, setInstructions] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    getPatientsForPhysio(user.id).then((p) => {
      setPatients(p);
      if (p[0]) setPatientId(p[0].id);
    });
  }, [user]);

  async function handleAssign() {
    if (!user || !patientId) return;
    await assignPrescription({
      patientId,
      physioId: user.id,
      exerciseId,
      sets,
      reps,
      frequency,
      instructions: instructions.trim() || undefined,
    });
    setSaved(true);
    setInstructions('');
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Assign Exercise</h1>
        <p className="text-sm text-ink-500">Patient → Exercise → Sets → Repetitions → Frequency → Instructions</p>
      </div>

      <div className="space-y-4 rounded-xl2 border border-teal-100 bg-white p-5 shadow-card">
        <Field label="Patient">
          <select
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-400"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Exercise">
          <select
            value={exerciseId}
            onChange={(e) => setExerciseId(e.target.value as ExerciseId)}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-400"
          >
            {Object.values(EXERCISE_DEFINITIONS).map((def) => (
              <option key={def.id} value={def.id}>
                {def.name}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Sets">
            <input
              type="number"
              min={1}
              max={10}
              value={sets}
              onChange={(e) => setSets(Number(e.target.value))}
              className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-400"
            />
          </Field>
          <Field label="Repetitions">
            <input
              type="number"
              min={1}
              max={50}
              value={reps}
              onChange={(e) => setReps(Number(e.target.value))}
              className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-400"
            />
          </Field>
        </div>

        <Field label="Frequency">
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-400"
          >
            {FREQUENCIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Instructions (optional)">
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={3}
            placeholder="e.g. Keep motion slow and controlled."
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-400"
          />
        </Field>

        <button
          onClick={handleAssign}
          disabled={!patientId}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-500 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 disabled:opacity-60"
        >
          Assign exercise
        </button>

        {saved && (
          <p className="flex items-center justify-center gap-1.5 text-sm text-teal-600">
            <CheckCircle2 size={16} /> Assigned successfully
          </p>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-700">{label}</span>
      {children}
    </label>
  );
}
