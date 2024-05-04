import { StartSyncExecutionOutput } from '@aws-sdk/client-sfn';
import { StepFunctionsError } from './types';

export const handleStepFunctionOutput = (result: StartSyncExecutionOutput) => {
  if (result.error && result.cause) {
    // try to match ApiError
    const error = parseStepFunctionsError(result.cause);
    throw error;
  } else if (!result.output) {
    console.log('No output present. Failed');
    throw new Error('Step functions finished without output');
  }

  try {
    return JSON.parse(result.output);
  } catch (error) {
    console.log('Output:', result.output);
    throw new Error('Failed to parse output');
  }
};

export const parseStepFunctionsError = (errorCause: string) => {
  const stepFunctionsError = JSON.parse(errorCause) as StepFunctionsError;
  return new Error(stepFunctionsError.errorMessage || 'Unknown Error');
};
