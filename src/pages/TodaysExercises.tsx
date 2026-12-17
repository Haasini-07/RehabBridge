import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { getPrescriptionsForPatient } from '../lib/db';
import type { ExercisePrescription } from '../types';
import { ExerciseCard } from '../components/ExerciseCard';

export function TodaysExercises() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState<ExercisePrescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getPrescriptionsForPatient(user.id).then((rx) => {
      setPrescriptions(rx);
      setLoading(false);
    });
  }, [user]);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-ink-900">Today's Exercises</h1>
      {loading && <p className="text-ink-500">Loading…</p>}
      {!loading && prescriptions.length === 0 && (
        <p className="text-ink-500">No exercises have been assigned yet — check back after your next consultation.</p>
      )}
      <div className="space-y-2.5">
        {prescriptions.map((rx) => (
          <ExerciseCard key={rx.id} prescription={rx} onClick={() => navigate(`/patient/session/${rx.id}`)} />
        ))}
      </div>
    </div>
  );
}
