import { describe, expect, it } from 'vitest';
import { FailureAnalysisResponseParser } from '../../src/ai/failureAnalysisResponseParser';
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
  steps: [{ name: 'Get user carts', status: 'FAILED' }],
  evidence: {},
  errors: ['Expected carts'],
  metadata: {
    generatedBy: 'APIFlow Guard',
    reportVersion: '1.0.0'
  }
};

const validJson = {
  severity: 'HIGH',
  confidence: 0.8,
  technicalSummary: 'Technical summary',
  businessSummary: 'Business summary',
  possibleRootCause: 'Root cause',
  impact: 'Impact',
  suggestedNextStep: 'Next step'
};

describe('FailureAnalysisResponseParser', () => {
  it('parses valid JSON', () => {
    const analysis = new FailureAnalysisResponseParser().parse(JSON.stringify(validJson), report);

    expect(analysis).toMatchObject({
      flowName: 'AuthenticatedCartFlow',
      status: 'ANALYZED',
      severity: 'HIGH',
      confidence: 0.8,
      technicalSummary: 'Technical summary',
      generatedBy: 'ai-provider'
    });
  });

  it('parses JSON inside markdown fences', () => {
    const analysis = new FailureAnalysisResponseParser().parse(
      `\`\`\`json\n${JSON.stringify(validJson)}\n\`\`\``,
      report
    );

    expect(analysis.possibleRootCause).toBe('Root cause');
  });

  it('applies defaults for missing fields', () => {
    const analysis = new FailureAnalysisResponseParser().parse('{}', report);

    expect(analysis.severity).toBe('MEDIUM');
    expect(analysis.confidence).toBe(0.5);
    expect(analysis.technicalSummary).toBe('No technical summary was provided.');
  });

  it('normalizes confidence and invalid severity', () => {
    const analysis = new FailureAnalysisResponseParser().parse(
      JSON.stringify({
        ...validJson,
        severity: 'UNKNOWN',
        confidence: 2
      }),
      report
    );

    expect(analysis.severity).toBe('MEDIUM');
    expect(analysis.confidence).toBe(1);
  });

  it('throws a controlled error for invalid text', () => {
    expect(() => new FailureAnalysisResponseParser().parse('not json', report)).toThrow(
      'Unable to parse LLM failure analysis response'
    );
  });

  it('does not return secrets', () => {
    const analysis = new FailureAnalysisResponseParser().parse(
      JSON.stringify({
        ...validJson,
        technicalSummary: 'Authorization: Bearer abc.def.ghi',
        possibleRootCause: 'password leaked'
      }),
      report
    );

    expect(JSON.stringify(analysis)).not.toContain('abc.def.ghi');
    expect(analysis.technicalSummary).toContain('***MASKED***');
  });
});
