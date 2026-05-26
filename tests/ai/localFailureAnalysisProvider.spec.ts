import { describe, expect, it } from 'vitest';
import { LocalFailureAnalysisProvider } from '../../src/ai/localFailureAnalysisProvider';
import type { FlowReport } from '../../src/types/report.types';

const createReport = (overrides: Partial<FlowReport> = {}): FlowReport => ({
  id: 'report-id',
  framework: 'APIFlow Guard',
  flowName: 'AuthenticatedCartFlow',
  status: 'FAILED',
  environment: 'test',
  startedAt: '2026-01-01T00:00:00.000Z',
  finishedAt: '2026-01-01T00:00:01.000Z',
  durationMs: 1000,
  summary: {
    totalSteps: 2,
    passedSteps: 1,
    failedSteps: 1,
    skippedSteps: 0,
    message: 'Flow failed'
  },
  steps: [
    { name: 'Login', status: 'PASSED', durationMs: 100, message: 'OK' },
    {
      name: 'Get user carts',
      status: 'FAILED',
      durationMs: 200,
      message: 'Expected carts response',
      error: 'Expected carts response'
    }
  ],
  evidence: { userId: 1 },
  errors: ['Expected carts response'],
  metadata: {
    generatedBy: 'APIFlow Guard',
    reportVersion: '1.0.0'
  },
  ...overrides
});

describe('LocalFailureAnalysisProvider', () => {
  it('returns SKIPPED analysis for passed reports', async () => {
    const analysis = await new LocalFailureAnalysisProvider().analyze({
      report: createReport({
        status: 'PASSED',
        steps: [{ name: 'Login', status: 'PASSED' }],
        errors: []
      })
    });

    expect(analysis.status).toBe('SKIPPED');
    expect(analysis.severity).toBe('LOW');
    expect(analysis.technicalSummary).toBe('No failed steps were detected.');
  });

  it('analyzes failed reports', async () => {
    const analysis = await new LocalFailureAnalysisProvider().analyze({ report: createReport() });

    expect(analysis.status).toBe('ANALYZED');
    expect(analysis.evidence.failedSteps).toEqual(['Get user carts']);
    expect(analysis.evidence.errors).toEqual(['Expected carts response']);
    expect(analysis.technicalSummary).toContain('Get user carts');
    expect(analysis.businessSummary).toContain('business validation');
    expect(analysis.possibleRootCause).toContain('Expected carts response');
    expect(analysis.impact).toContain('AuthenticatedCartFlow');
    expect(analysis.suggestedNextStep).toContain('Get user carts');
    expect(analysis.confidence).toBeGreaterThanOrEqual(0);
    expect(analysis.confidence).toBeLessThanOrEqual(1);
  });

  it('classifies severity', async () => {
    const high = await new LocalFailureAnalysisProvider().analyze({ report: createReport() });
    const critical = await new LocalFailureAnalysisProvider().analyze({
      report: createReport({ flowName: 'PaymentCheckoutFlow' })
    });

    expect(high.severity).toBe('HIGH');
    expect(critical.severity).toBe('CRITICAL');
  });

  it('does not expose tokens or passwords', async () => {
    const analysis = await new LocalFailureAnalysisProvider().analyze({
      report: createReport({
        evidence: {
          accessToken: 'access-token',
          password: 'super-secret-password'
        },
        errors: ['Authorization: Bearer abc.def.ghi']
      })
    });
    const text = JSON.stringify(analysis);

    expect(text).not.toContain('access-token');
    expect(text).not.toContain('super-secret-password');
    expect(text).not.toContain('abc.def.ghi');
    expect(text).toContain('***MASKED***');
  });
});
