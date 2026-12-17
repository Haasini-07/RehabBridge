import { BaseRepAnalyzer } from './baseAnalyzer';
import { angleAt, avgVisible, LM, type Landmark } from './types';

/**
 * Bicep curl: tracked via elbow angle (shoulder-elbow-wrist). Arm extended
 * down ~160-180°, fully curled ~<50°. Form check flags the elbow swinging
 * forward away from the torso (should stay roughly under the shoulder).
 */
function getElbowAngle(lm: Landmark[]): number | null {
  const leftVis = avgVisible(lm[LM.LEFT_SHOULDER], lm[LM.LEFT_ELBOW], lm[LM.LEFT_WRIST]);
  const rightVis = avgVisible(lm[LM.RIGHT_SHOULDER], lm[LM.RIGHT_ELBOW], lm[LM.RIGHT_WRIST]);
  if (leftVis < 0.4 && rightVis < 0.4) return null;

  const useLeft = leftVis >= rightVis;
  const shoulder = useLeft ? lm[LM.LEFT_SHOULDER] : lm[LM.RIGHT_SHOULDER];
  const elbow = useLeft ? lm[LM.LEFT_ELBOW] : lm[LM.RIGHT_ELBOW];
  const wrist = useLeft ? lm[LM.LEFT_WRIST] : lm[LM.RIGHT_WRIST];
  return angleAt(shoulder, elbow, wrist);
}

function checkElbowSwing(lm: Landmark[]): 'excessive_compensation' | null {
  const lShoulder = lm[LM.LEFT_SHOULDER];
  const rShoulder = lm[LM.RIGHT_SHOULDER];
  const lElbow = lm[LM.LEFT_ELBOW];
  const rElbow = lm[LM.RIGHT_ELBOW];
  if (!lShoulder || !rShoulder || !lElbow || !rElbow) return null;

  const shoulderSpan = Math.abs(lShoulder.x - rShoulder.x) || 0.2;
  const leftDrift = Math.abs(lElbow.x - lShoulder.x) / shoulderSpan;
  const rightDrift = Math.abs(rElbow.x - rShoulder.x) / shoulderSpan;
  if (Math.max(leftDrift, rightDrift) > 0.45) return 'excessive_compensation';
  return null;
}

export function createBicepCurlAnalyzer(setsTarget: number, repsPerSet: number) {
  return new BaseRepAnalyzer('bicep_curl', {
    downThreshold: 90,
    upThreshold: 150,
    minRepDurationMs: 600,
    requiredDepthAngle: 65,
    depthIssue: 'incomplete_range',
    repsPerSet,
    setsTarget,
    getAngle: getElbowAngle,
    checkCompensation: checkElbowSwing,
    goodFormMessage: 'Elbow steady, good curl',
  });
}
