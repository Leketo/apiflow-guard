import { describe, expect, it, vi } from 'vitest';
import { AiFailureAnalyzer } from '../../src/ai/aiFailureAnalyzer';
import type { FailureAnalysisProvider } from '../../src/types/ai.types';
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
  steps: [{ name: 'Login', status: 'FAILED', message: 'Authorization: Bearer abc.def.ghi' }],
  evidence: { accessToken: 'access-token' },
  errors: ['Authorization: Bearer abc.def.ghi'],
  metadata: {
    generatedBy: 'APIFlow Guard',
    reportVersion: '1.0.0'
  }
};

describe('AiFailureAnalyzer', () => {
  it('delegates to the provider with sanitized input', async () => {
    const analyze = vi.fn<FailureAnalysisProvider['analyze']>(async (input) => ({
      flowName: input.report.flowName,
      status: 'ANALYZED',
      severity: 'HIGH',
      confidence: 0.8,
      technicalSummary: JSON.stringify(input.report),
      businessSummary: 'Business summary',
      possibleRootCause: 'Root cause',
      impact: 'Impact',
      suggestedNextStep: 'Next step',
      evidence: {
        flowName: input.report.flowName,
        status: input.report.status,
        failedSteps: ['Login'],
        errors: input.report.errors,
        durationMs: input.report.durationMs,
        environment: input.report.environment
      },
      generatedBy: 'local-provider'
    }));
    const provider: FailureAnalysisProvider = { analyze };

    const analysis = await new AiFailureAnalyzer({ provider }).analyze(report);

    expect(analyze).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(analyze.mock.calls[0]?.[0])).not.toContain('access-token');
    expect(JSON.stringify(analyze.mock.calls[0]?.[0])).not.toContain('abc.def.ghi');
    expect(JSON.stringify(analysis)).not.toContain('access-token');
  });

  it('handles empty evidence with the local provider', async () => {
    const analysis = await new AiFailureAnalyzer().analyze({
      ...report,
      evidence: {},
      errors: []
    });

    expect(analysis.status).toBe('ANALYZED');
    expect(analysis.confidence).toBeGreaterThan(0);
  });
});
