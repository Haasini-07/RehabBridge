import { BaseRepAnalyzer } from './baseAnalyzer';
import { angleAt, avgVisible, LM, type Landmark } from './types';

/**
 * Knee extension (seated): rest position is bent (~90°), the rep is
 * straightening the leg out (~170°+) then returning to bent.
 * Because our shared state machine expects "rest = high angle, work = low
 * angle" (like a squat), we track a transformed angle = 180 - kneeAngle so
 * extending the leg drives the transformed value down, matching that model.
 */
function getTransformedAngle(lm: Landmark[]): number | null {
  const leftVis = avgVisible(lm[LM.LEFT_HIP], lm[LM.LEFT_KNEE], lm[LM.LEFT_ANKLE]);
  const rightVis = avgVisible(lm[LM.RIGHT_HIP], lm[LM.RIGHT_KNEE], lm[LM.RIGHT_ANKLE]);
  if (leftVis < 0.4 && rightVis < 0.4) return null;

  const useLeft = leftVis >= rightVis;
  const hip = useLeft ? lm[LM.LEFT_HIP] : lm[LM.RIGHT_HIP];
  const knee = useLeft ? lm[LM.LEFT_KNEE] : lm[LM.RIGHT_KNEE];
  const ankle = useLeft ? lm[LM.LEFT_ANKLE] : lm[LM.RIGHT_ANKLE];
  const kneeAngle = angleAt(hip, knee, ankle);
  return 180 - kneeAngle;
}

function checkTorsoLean(lm: Landmark[]): 'unstable_torso' | null {
  const lShoulder = lm[LM.LEFT_SHOULDER];
  const rShoulder = lm[LM.RIGHT_SHOULDER];
  const lHip = lm[LM.LEFT_HIP];
  const rHip = lm[LM.RIGHT_HIP];
  if (!lShoulder || !rShoulder || !lHip || !rHip) return null;

  const shoulderMidX = (lShoulder.x + rShoulder.x) / 2;
  const shoulderMidY = (lShoulder.y + rShoulder.y) / 2;
  const hipMidX = (lHip.x + rHip.x) / 2;
  const hipMidY = (lHip.y + rHip.y) / 2;

  const dx = shoulderMidX - hipMidX;
  const dy = shoulderMidY - hipMidY;
  const angleFromVertical = (Math.atan2(Math.abs(dx), Math.abs(dy)) * 180) / Math.PI;
  if (angleFromVertical > 18) return 'unstable_torso';
  return null;
}

export function createKneeExtensionAnalyzer(setsTarget: number, repsPerSet: number) {
  // In transformed-angle space: rest (bent) ~ low value, full extension ~ high value.
  // The base state machine calls "down" the work phase, so thresholds are inverted here:
  // extension is the "down" (working) phase in transformed space? No — see note below.
  //
  // Transformed angle at rest (knee bent ~95°) = 85 (high-ish).
  // Transformed angle at full extension (~170°) = 10 (low).
  // So "down" phase (transformed < downThreshold) = leg extended/working, matching
  // the base analyzer's expectation that the work phase is the low-value phase.
  return new BaseRepAnalyzer('knee_extension', {
    downThreshold: 60,
    upThreshold: 75,
    minRepDurationMs: 900,
    requiredDepthAngle: 25, // transformed peak must go below this => real angle above 155°
    depthIssue: 'incomplete_range',
    repsPerSet,
    setsTarget,
    getAngle: getTransformedAngle,
    checkCompensation: checkTorsoLean,
    goodFormMessage: 'Full extension, nice control',
  });
}
