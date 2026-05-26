import { describe, expect, it } from 'vitest';
import { FailureAnalysisPromptBuilder } from '../../src/ai/failureAnalysisPromptBuilder';
import type { FlowReport } from '../../src/types/report.types';

const report: FlowReport = {
  id: 'report-id',
  framework: 'APIFlow Guard',
  flowName: 'AuthenticatedCartFlow',
  status: 'FAILED',
  environment: 'test',
  startedAt: '2026-01-01T00:00:00.000Z',
  finishedAt: '2026-01-01T00:00:01.000Z',
  durationMs: 1000,
  summary: {
    totalSteps: 1,
    passedSteps: 0,
    failedSteps: 1,
    skippedSteps: 0,
    message: 'Flow failed'
  },
  steps: [{ name: 'Get user carts', status: 'FAILED', message: 'Cart assertion failed' }],
  evidence: {
    userId: 1,
    password: 'super-secret-password',
    accessToken: 'access-token'
  },
  errors: ['Authorization: Bearer abc.def.ghi'],
  metadata: {
    generatedBy: 'APIFlow Guard',
    reportVersion: '1.0.0'
  }
};

describe('FailureAnalysisPromptBuilder', () => {
  it('builds a stable prompt with report context', () => {
    const prompt = new FailureAnalysisPromptBuilder().build(report);

    expect(prompt).toContain('Flow:\nAuthenticatedCartFlow');
    expect(prompt).toContain('Status:\nFAILED');
    expect(prompt).toContain('- Get user carts: Cart assertion failed');
    expect(prompt).toContain('Authorization: Bearer ***MASKED***');
    expect(prompt).toContain('"userId": 1');
    expect(prompt).toContain('technicalSummary');
    expect(prompt).toContain('businessSummary');
  });

  it('does not include secrets', () => {
    const prompt = new FailureAnalysisPromptBuilder().build(report);

    expect(prompt).not.toContain('super-secret-password');
    expect(prompt).not.toContain('access-token');
    expect(prompt).not.toContain('abc.def.ghi');
  });
});
