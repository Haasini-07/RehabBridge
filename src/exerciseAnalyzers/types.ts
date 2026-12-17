import type { MovementIssue, RepRecord } from '../types';

// A single MediaPipe pose landmark, normalized 0-1 within the frame.
export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

// MediaPipe Pose Landmarker's 33-point body model, indices we actually use.
export const LM = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
} as const;

/** Angle (degrees) at point b, formed by rays b->a and b->c. */
export function angleAt(a: Landmark, b: Landmark, c: Landmark): number {
  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;
  const dot = abx * cbx + aby * cby;
  const magAB = Math.hypot(abx, aby);
  const magCB = Math.hypot(cbx, cby);
  if (magAB === 0 || magCB === 0) return 0;
  const cos = Math.min(1, Math.max(-1, dot / (magAB * magCB)));
  return (Math.acos(cos) * 180) / Math.PI;
}

export function avgVisible(...lms: Landmark[]): number {
  const vis = lms.map((l) => l.visibility ?? 1);
  return vis.reduce((a, b) => a + b, 0) / vis.length;
}

/** Live, per-frame state an analyzer reports back to the UI. */
export interface LiveAnalysisState {
  phase: 'up' | 'down' | 'mid';
  primaryAngle: number;
  repCount: number;
  setCount: number;
  feedback: string | null;
  formQualityLive: 'good' | 'warning' | null;
  repJustCompleted: boolean;
  sessionComplete: boolean;
}

export interface AnalyzerResult {
  reps: RepRecord[];
  issuesDetected: MovementIssue[];
  feedbackLog: string[];
}

/** Contract every exercise analyzer implements. Keeps CV logic swappable per-exercise. */
export interface ExerciseAnalyzer {
  readonly exerciseId: string;
  /** Feed one frame of landmarks in. Returns the current live state. */
  processFrame(landmarks: Landmark[], timestampMs: number): LiveAnalysisState;
  /** Pull the full structured result once the session ends. */
  getResult(): AnalyzerResult;
  reset(): void;
}

/** Shared low-pass filter to stop jittery landmarks from causing false rep counts. */
export class Smoother {
  private value: number | null = null;
  constructor(private alpha = 0.35) {}
  push(next: number): number {
    if (this.value === null) {
      this.value = next;
    } else {
      this.value = this.value + this.alpha * (next - this.value);
    }
    return this.value;
  }
  reset() {
    this.value = null;
  }
}
