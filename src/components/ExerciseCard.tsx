import { CheckCircle2, ChevronRight, Dumbbell } from 'lucide-react';
import type { ExercisePrescription } from '../types';
import { EXERCISE_DEFINITIONS } from '../exerciseAnalyzers';

interface ExerciseCardProps {
  prescription: ExercisePrescription;
  done?: boolean;
  onClick?: () => void;
}

export function ExerciseCard({ prescription, done, onClick }: ExerciseCardProps) {
  const def = EXERCISE_DEFINITIONS[prescription.exerciseId];
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className="flex w-full items-center gap-4 rounded-xl2 border border-teal-100 bg-white p-4 text-left shadow-card transition hover:border-teal-300 disabled:cursor-default disabled:opacity-70"
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          done ? 'bg-teal-500 text-white' : 'bg-teal-50 text-teal-600'
        }`}
      >
        {done ? <CheckCircle2 size={22} /> : <Dumbbell size={20} />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink-900">{def.name}</p>
        <p className="text-sm text-ink-500">
          {prescription.sets} sets × {prescription.reps} reps · {prescription.frequency}
        </p>
      </div>
      {onClick && <ChevronRight size={18} className="shrink-0 text-ink-300" />}
    </button>
  );
}
