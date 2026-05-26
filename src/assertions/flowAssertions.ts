import { FlowStatus, FlowStepStatus, type AuthenticatedCartFlowResult } from '../types/flow.types';

export const FLOW_ASSERTIONS_MODULE = 'flowAssertions' as const;

export const assertFlowPassed = (result: AuthenticatedCartFlowResult): void => {
  if (result.status !== FlowStatus.PASSED) {
    throw new Error(`Expected flow to pass, received ${result.status}`);
  }
};

export const assertFlowHasStep = (
  result: AuthenticatedCartFlowResult,
  stepName: string
): void => {
  if (!result.steps.some((step) => step.name === stepName)) {
    throw new Error(`Expected flow to include step "${stepName}"`);
  }
};

export const assertFlowStepPassed = (
  result: AuthenticatedCartFlowResult,
  stepName: string
): void => {
  const step = result.steps.find((item) => item.name === stepName);

  if (!step) {
    throw new Error(`Expected flow to include step "${stepName}"`);
  }

  if (step.status !== FlowStepStatus.PASSED) {
    throw new Error(`Expected step "${stepName}" to pass, received ${step.status}`);
  }
};
