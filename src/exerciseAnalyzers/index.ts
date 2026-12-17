import type { ExerciseId, ExerciseDefinition } from '../types';
import type { ExerciseAnalyzer } from './types';
import { createSquatAnalyzer } from './squat';
import { createKneeExtensionAnalyzer } from './kneeExtension';
import { createBicepCurlAnalyzer } from './bicepCurl';

export const EXERCISE_DEFINITIONS: Record<ExerciseId, ExerciseDefinition> = {
  squat: {
    id: 'squat',
    name: 'Squat',
    description: 'Stand with feet shoulder-width apart, lower into a squat, then return to standing.',
    targetJoint: 'Knee (hip-knee-ankle)',
  },
  knee_extension: {
    id: 'knee_extension',
    name: 'Knee Extension',
    description: 'Seated, straighten the knee fully, hold briefly, then lower with control.',
    targetJoint: 'Knee (hip-knee-ankle)',
  },
  bicep_curl: {
    id: 'bicep_curl',
    name: 'Bicep Curl',
    description: 'Curl the hand toward the shoulder, keeping the elbow close to the body, then lower.',
    targetJoint: 'Elbow (shoulder-elbow-wrist)',
  },
};

/** Create a fresh analyzer instance for a given exercise + session target. */
export function createAnalyzer(
  exerciseId: ExerciseId,
  setsTarget: number,
  repsPerSet: number
): ExerciseAnalyzer {
  switch (exerciseId) {
    case 'squat':
      return createSquatAnalyzer(setsTarget, repsPerSet);
    case 'knee_extension':
      return createKneeExtensionAnalyzer(setsTarget, repsPerSet);
    case 'bicep_curl':
      return createBicepCurlAnalyzer(setsTarget, repsPerSet);
    default: {
      const _exhaustive: never = exerciseId;
      throw new Error(`No analyzer registered for exercise: ${_exhaustive}`);
    }
  }
}
