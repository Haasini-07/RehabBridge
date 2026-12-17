import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, TriangleAlert, Video, XCircle } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getPrescriptionsForPatient, saveSessionReport } from '../lib/db';
import type { ExercisePrescription } from '../types';
import { EXERCISE_DEFINITIONS } from '../exerciseAnalyzers';
import { usePoseDetection } from '../hooks/usePoseDetection';
import { PoseOverlay } from '../components/PoseOverlay';
import { buildSessionReport } from '../lib/reportGenerator';

const PREVIEW_W = 640;
const PREVIEW_H = 480;

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function CameraSession() {
  const { prescriptionId } = useParams<{ prescriptionId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prescription, setPrescription] = useState<ExercisePrescription | null>(null);
  const [ended, setEnded] = useState(false);
  const finishing = useRef(false);

  useEffect(() => {
    if (!user || !prescriptionId) return;
    getPrescriptionsForPatient(user.id).then((all) => {
      setPrescription(all.find((p) => p.id === prescriptionId) ?? null);
    });
  }, [user, prescriptionId]);

  const { videoRef, live, landmarks, cameraError, modelLoading, getFinalResult, elapsedSeconds } =
    usePoseDetection({
      exerciseId: prescription?.exerciseId ?? 'squat',
      setsTarget: prescription?.sets ?? 1,
      repsPerSet: prescription?.reps ?? 1,
      active: Boolean(prescription) && !ended,
    });

  const def = prescription ? EXERCISE_DEFINITIONS[prescription.exerciseId] : null;

  const finishSession = useMemo(
    () => async () => {
      if (finishing.current || !prescription || !user) return;
      finishing.current = true;
      setEnded(true);
      const result = getFinalResult();
      const report = buildSessionReport(
        prescription,
        user.id,
        result ?? { reps: [], issuesDetected: [], feedbackLog: [] },
        elapsedSeconds
      );
      await saveSessionReport(report);
      navigate(`/patient/report`, { state: { report }, replace: true });
    },
    [prescription, user, getFinalResult, elapsedSeconds, navigate]
  );

  useEffect(() => {
    if (live?.sessionComplete && !finishing.current) {
      const t = setTimeout(finishSession, 1600);
      return () => clearTimeout(t);
    }
  }, [live?.sessionComplete, finishSession]);

  if (!prescription || !def) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-500">
        <Loader2 className="mr-2 animate-spin" size={18} /> Loading exercise…
      </div>
    );
  }

  const borderColor =
    live?.formQualityLive === 'warning'
      ? 'border-orange-400'
      : live?.formQualityLive === 'good'
      ? 'border-teal-400'
      : 'border-ink-900';

  return (
    <div className="flex min-h-screen flex-col bg-ink-900">
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-white/80 hover:bg-white/10"
        >
          <ArrowLeft size={18} /> Exit
        </button>
        <span className="font-mono text-sm text-white/70">{formatTime(elapsedSeconds)}</span>
      </div>

      <div className="mx-auto w-full max-w-2xl px-4">
        <div className="mb-3 text-center text-white">
          <h1 className="font-display text-xl font-bold">{def.name}</h1>
          <p className="text-sm text-white/60">{def.description}</p>
        </div>

        <div
          className={`relative mx-auto overflow-hidden rounded-2xl border-4 bg-black transition-colors ${borderColor}`}
          style={{ aspectRatio: `${PREVIEW_W} / ${PREVIEW_H}` }}
        >
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            style={{ transform: 'scaleX(-1)' }}
            playsInline
            muted
          />
          <div className="absolute inset-0" style={{ transform: 'scaleX(-1)' }}>
            <PoseOverlay
              landmarks={landmarks}
              formQuality={live?.formQualityLive ?? null}
              width={PREVIEW_W}
              height={PREVIEW_H}
            />
          </div>

          {(modelLoading || cameraError) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 px-6 text-center text-white">
              {cameraError ? (
                <>
                  <TriangleAlert size={28} className="text-orange-400" />
                  <p className="text-sm">{cameraError}</p>
                  <p className="text-xs text-white/50">Allow camera access and reload this page.</p>
                </>
              ) : (
                <>
                  <Loader2 size={28} className="animate-spin text-teal-400" />
                  <p className="text-sm">Loading camera & pose model…</p>
                </>
              )}
            </div>
          )}

          {!modelLoading && !cameraError && (
            <>
              <div className="absolute left-3 top-3 rounded-lg bg-black/50 px-3 py-2 text-white backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-white/60">Set</p>
                <p className="font-display text-lg font-bold leading-none">
                  {Math.min((live?.setCount ?? 0) + 1, prescription.sets)} / {prescription.sets}
                </p>
              </div>
              <div className="absolute right-3 top-3 rounded-lg bg-black/50 px-3 py-2 text-right text-white backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-white/60">Reps</p>
                <p className="font-display text-lg font-bold leading-none">
                  {Math.max(0, (live?.repCount ?? 0) - (live?.setCount ?? 0) * prescription.reps)} /{' '}
                  {prescription.reps}
                </p>
              </div>

              {live?.feedback && (
                <div
                  className={`absolute bottom-3 left-1/2 w-[92%] -translate-x-1/2 rounded-xl px-4 py-2.5 text-center text-sm font-medium text-white backdrop-blur ${
                    live.formQualityLive === 'warning' ? 'bg-orange-500/90' : 'bg-teal-600/90'
                  }`}
                >
                  {live.feedback}
                </div>
              )}
            </>
          )}
        </div>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            onClick={finishSession}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
          >
            <XCircle size={16} /> End session
          </button>
        </div>

        {live?.sessionComplete && (
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-sm text-teal-300">
            <Video size={16} /> Session complete — preparing your report…
          </p>
        )}

        <p className="mx-auto mt-6 max-w-md text-center text-xs text-white/40">
          Your camera feed is processed on this device only, in real time. No video is recorded or uploaded.
        </p>
      </div>
    </div>
  );
}
