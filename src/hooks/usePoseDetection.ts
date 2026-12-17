import { useEffect, useRef, useState, useCallback, type RefObject } from 'react';
import { FilesetResolver, PoseLandmarker, type PoseLandmarkerResult } from '@mediapipe/tasks-vision';
import type { ExerciseId } from '../types';
import { createAnalyzer } from '../exerciseAnalyzers';
import type { ExerciseAnalyzer, Landmark, LiveAnalysisState } from '../exerciseAnalyzers/types';

const WASM_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

// Cache the landmarker across sessions in the same tab — it's slow to load.
let cachedLandmarker: PoseLandmarker | null = null;
let landmarkerPromise: Promise<PoseLandmarker> | null = null;

async function getLandmarker(): Promise<PoseLandmarker> {
  if (cachedLandmarker) return cachedLandmarker;
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
      });
      cachedLandmarker = landmarker;
      return landmarker;
    })();
  }
  return landmarkerPromise;
}

export interface UsePoseDetectionOptions {
  exerciseId: ExerciseId;
  setsTarget: number;
  repsPerSet: number;
  active: boolean;
}

export interface UsePoseDetectionState {
  videoRef: RefObject<HTMLVideoElement>;
  live: LiveAnalysisState | null;
  landmarks: Landmark[] | null;
  cameraError: string | null;
  modelLoading: boolean;
  getFinalResult: () => ReturnType<ExerciseAnalyzer['getResult']> | null;
  elapsedSeconds: number;
}

export function usePoseDetection(opts: UsePoseDetectionOptions): UsePoseDetectionState {
  const { exerciseId, setsTarget, repsPerSet, active } = opts;
  const videoRef = useRef<HTMLVideoElement>(null);
  const analyzerRef = useRef<ExerciseAnalyzer | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startedAtRef = useRef<number>(0);

  const [live, setLive] = useState<LiveAnalysisState | null>(null);
  const [landmarks, setLandmarks] = useState<Landmark[] | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // (Re)create the analyzer whenever the exercise/target changes.
  useEffect(() => {
    analyzerRef.current = createAnalyzer(exerciseId, setsTarget, repsPerSet);
    setLive(null);
  }, [exerciseId, setsTarget, repsPerSet]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;

    async function setup() {
      setModelLoading(true);
      setCameraError(null);
      try {
        const [landmarker, stream] = await Promise.all([
          getLandmarker(),
          navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480, facingMode: 'user' },
            audio: false,
          }),
        ]);
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setModelLoading(false);
        startedAtRef.current = performance.now();

        const loop = () => {
          if (cancelled) return;
          const video = videoRef.current;
          if (video && video.readyState >= 2) {
            const result: PoseLandmarkerResult = landmarker.detectForVideo(video, performance.now());
            const lm = result.landmarks?.[0] as Landmark[] | undefined;
            if (lm && analyzerRef.current) {
              setLandmarks(lm);
              const state = analyzerRef.current.processFrame(lm, performance.now());
              setLive(state);
            } else {
              setLandmarks(null);
            }
            setElapsedSeconds(Math.round((performance.now() - startedAtRef.current) / 1000));
          }
          rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
      } catch (err) {
        if (!cancelled) {
          setCameraError(
            err instanceof Error
              ? `Could not access camera: ${err.message}`
              : 'Could not access the camera.'
          );
          setModelLoading(false);
        }
      }
    }

    setup();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [active, exerciseId]);

  const getFinalResult = useCallback(() => {
    return analyzerRef.current ? analyzerRef.current.getResult() : null;
  }, []);

  return { videoRef, live, landmarks, cameraError, modelLoading, getFinalResult, elapsedSeconds };
}
