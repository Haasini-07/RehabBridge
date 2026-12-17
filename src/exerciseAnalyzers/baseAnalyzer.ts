import type { MovementIssue, RepRecord } from '../types';
import { ISSUE_FEEDBACK } from '../types';
import type { AnalyzerResult, ExerciseAnalyzer, Landmark, LiveAnalysisState } from './types';
import { Smoother } from './types';

export interface RepConfig {
  /** Angle (degrees) below which the movement counts as "flexed / down". */
  downThreshold: number;
  /** Angle (degrees) above which the movement counts as "extended / up" (completes a rep). */
  upThreshold: number;
  /** A rep faster than this (ms) is flagged as too fast to control form. */
  minRepDurationMs: number;
  /** A rep that never goes below this angle is flagged as insufficient depth/range. Optional. */
  requiredDepthAngle?: number;
  depthIssue?: MovementIssue;
  /** Reps target per set, used purely to know when a set is complete. */
  repsPerSet: number;
  setsTarget: number;
  /** Extract the primary tracked joint angle from a frame of landmarks. */
  getAngle: (lm: Landmark[]) => number | null;
  /** Optional extra per-frame compensation check, called while in the "down" phase. */
  checkCompensation?: (lm: Landmark[]) => MovementIssue | null;
  goodFormMessage: string;
}

const FEEDBACK_MIN_INTERVAL_MS = 1400;

export class BaseRepAnalyzer implements ExerciseAnalyzer {
  readonly exerciseId: string;
  private cfg: RepConfig;
  private smoother = new Smoother(0.3);

  private phase: 'up' | 'down' = 'up';
  private repCount = 0;
  private setCount = 0;
  private peakAngleThisRep = 180;
  private repStartedAt = 0;
  private compensationSeenThisRep = false;

  private allReps: RepRecord[] = [];
  private issuesSet = new Set<MovementIssue>();
  private feedbackLog: string[] = [];
  private lastFeedbackAt = 0;
  private lastFeedback: string | null = null;
  private sessionComplete = false;

  constructor(exerciseId: string, cfg: RepConfig) {
    this.exerciseId = exerciseId;
    this.cfg = cfg;
  }

  reset() {
    this.smoother.reset();
    this.phase = 'up';
    this.repCount = 0;
    this.setCount = 0;
    this.peakAngleThisRep = 180;
    this.repStartedAt = 0;
    this.compensationSeenThisRep = false;
    this.allReps = [];
    this.issuesSet.clear();
    this.feedbackLog = [];
    this.lastFeedbackAt = 0;
    this.lastFeedback = null;
    this.sessionComplete = false;
  }

  private emit(msg: string, now: number, force = false): string | null {
    if (!force && now - this.lastFeedbackAt < FEEDBACK_MIN_INTERVAL_MS && msg === this.lastFeedback) {
      return this.lastFeedback;
    }
    if (!force && now - this.lastFeedbackAt < 500) {
      return this.lastFeedback;
    }
    this.lastFeedbackAt = now;
    this.lastFeedback = msg;
    if (this.feedbackLog[this.feedbackLog.length - 1] !== msg) {
      this.feedbackLog.push(msg);
    }
    return msg;
  }

  processFrame(landmarks: Landmark[], timestampMs: number): LiveAnalysisState {
    if (this.sessionComplete) {
      return {
        phase: this.phase,
        primaryAngle: 0,
        repCount: this.repCount,
        setCount: this.setCount,
        feedback: 'Session complete',
        formQualityLive: null,
        repJustCompleted: false,
        sessionComplete: true,
      };
    }

    const rawAngle = this.cfg.getAngle(landmarks);
    let repJustCompleted = false;
    let feedback: string | null = null;
    let formQualityLive: 'good' | 'warning' | null = null;

    if (rawAngle == null) {
      feedback = this.emit('Move fully into camera view', timestampMs);
      return {
        phase: this.phase,
        primaryAngle: 0,
        repCount: this.repCount,
        setCount: this.setCount,
        feedback,
        formQualityLive: null,
        repJustCompleted: false,
        sessionComplete: false,
      };
    }

    const angle = this.smoother.push(rawAngle);

    if (this.phase === 'up' && angle < this.cfg.downThreshold) {
      // Entering the down/flexed phase of a rep.
      this.phase = 'down';
      this.repStartedAt = timestampMs;
      this.peakAngleThisRep = angle;
      this.compensationSeenThisRep = false;
    } else if (this.phase === 'down') {
      if (angle < this.peakAngleThisRep) this.peakAngleThisRep = angle;

      if (this.cfg.checkCompensation) {
        const issue = this.cfg.checkCompensation(landmarks);
        if (issue) {
          this.compensationSeenThisRep = true;
          this.issuesSet.add(issue);
          formQualityLive = 'warning';
          feedback = this.emit(ISSUE_FEEDBACK[issue], timestampMs);
        }
      }

      if (angle > this.cfg.upThreshold) {
        // Rep completes.
        this.phase = 'up';
        const durationMs = timestampMs - this.repStartedAt;
        const issues: MovementIssue[] = [];

        if (this.cfg.requiredDepthAngle != null && this.cfg.depthIssue) {
          if (this.peakAngleThisRep > this.cfg.requiredDepthAngle) {
            issues.push(this.cfg.depthIssue);
            this.issuesSet.add(this.cfg.depthIssue);
          }
        }
        if (durationMs < this.cfg.minRepDurationMs) {
          issues.push('too_fast');
          this.issuesSet.add('too_fast');
        }
        if (this.compensationSeenThisRep) {
          issues.push('excessive_compensation');
        }

        const correct = issues.length === 0;
        this.repCount += 1;
        this.allReps.push({
          index: this.repCount,
          correct,
          issues,
          peakAngle: Math.round(this.peakAngleThisRep),
          durationMs,
        });
        repJustCompleted = true;

        if (correct) {
          feedback = this.emit(this.cfg.goodFormMessage, timestampMs, true);
          formQualityLive = 'good';
        } else {
          feedback = this.emit(ISSUE_FEEDBACK[issues[0]], timestampMs, true);
          formQualityLive = 'warning';
        }

        if (this.repCount % this.cfg.repsPerSet === 0) {
          this.setCount += 1;
          if (this.setCount >= this.cfg.setsTarget) {
            this.sessionComplete = true;
            feedback = this.emit('Great work — session complete', timestampMs, true);
          }
        }
      }
    }

    if (!feedback) {
      feedback = this.lastFeedback;
    }

    return {
      phase: this.phase === 'down' ? 'down' : 'up',
      primaryAngle: Math.round(angle),
      repCount: this.repCount,
      setCount: Math.min(this.setCount, this.cfg.setsTarget),
      feedback,
      formQualityLive,
      repJustCompleted,
      sessionComplete: this.sessionComplete,
    };
  }

  getResult(): AnalyzerResult {
    return {
      reps: this.allReps,
      issuesDetected: Array.from(this.issuesSet),
      feedbackLog: this.feedbackLog,
    };
  }
}
