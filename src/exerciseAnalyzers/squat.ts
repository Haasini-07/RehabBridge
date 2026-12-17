import { BaseRepAnalyzer } from './baseAnalyzer';
import { angleAt, avgVisible, LM, type Landmark } from './types';

/**
 * Squat: tracked via the knee angle (hip-knee-ankle) on whichever leg is
 * more visible to the camera. Standing ~170-180°, full squat drops below ~100°.
 * Form checks: knee valgus (knee collapsing inward past the ankle) and depth.
 */
function getKneeAngle(lm: Landmark[]): number | null {
  const leftVis = avgVisible(lm[LM.LEFT_HIP], lm[LM.LEFT_KNEE], lm[LM.LEFT_ANKLE]);
  const rightVis = avgVisible(lm[LM.RIGHT_HIP], lm[LM.RIGHT_KNEE], lm[LM.RIGHT_ANKLE]);
  if (leftVis < 0.4 && rightVis < 0.4) return null;

  const useLeft = leftVis >= rightVis;
  const hip = useLeft ? lm[LM.LEFT_HIP] : lm[LM.RIGHT_HIP];
  const knee = useLeft ? lm[LM.LEFT_KNEE] : lm[LM.RIGHT_KNEE];
  const ankle = useLeft ? lm[LM.LEFT_ANKLE] : lm[LM.RIGHT_ANKLE];
  return angleAt(hip, knee, ankle);
}

function checkKneeValgus(lm: Landmark[]): 'knee_valgus' | null {
  const lKnee = lm[LM.LEFT_KNEE];
  const rKnee = lm[LM.RIGHT_KNEE];
  const lAnkle = lm[LM.LEFT_ANKLE];
  const rAnkle = lm[LM.RIGHT_ANKLE];
  if (!lKnee || !rKnee || !lAnkle || !rAnkle) return null;

  const kneeWidth = Math.abs(lKnee.x - rKnee.x);
  const ankleWidth = Math.abs(lAnkle.x - rAnkle.x);
  if (ankleWidth < 0.02) return null;
  // Knees noticeably narrower than ankles => collapsing inward.
  if (kneeWidth < ankleWidth * 0.65) return 'knee_valgus';
  return null;
}

export function createSquatAnalyzer(setsTarget: number, repsPerSet: number) {
  return new BaseRepAnalyzer('squat', {
    downThreshold: 130,
    upThreshold: 160,
    minRepDurationMs: 700,
    requiredDepthAngle: 110,
    depthIssue: 'insufficient_depth',
    repsPerSet,
    setsTarget,
    getAngle: getKneeAngle,
    checkCompensation: checkKneeValgus,
    goodFormMessage: 'Good depth and alignment',
  });
}
