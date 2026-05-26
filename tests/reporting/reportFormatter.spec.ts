import { describe, expect, it } from 'vitest';
import { ReportFormatter } from '../../src/reporting/reportFormatter';
import type { FailureAnalysis } from '../../src/types/ai.types';
import type { FlowReport } from '../../src/types/report.types';

const createReport = (overrides: Partial<FlowReport> = {}): FlowReport => ({
  id: 'authenticated-cart-flow-2026-01-01T00-00-00-000Z',
  framework: 'APIFlow Guard',
  flowName: 'AuthenticatedCartFlow',
  status: 'PASSED',
  environment: 'test',
  startedAt: '2026-01-01T00:00:00.000Z',
  finishedAt: '2026-01-01T00:00:01.234Z',
  durationMs: 1234,
  summary: {
    totalSteps: 2,
    passedSteps: 2,
    failedSteps: 0,
    skippedSteps: 0,
    message: 'AuthenticatedCartFlow completed successfully'
  },
  steps: [
    {
      name: 'Login',
      status: 'PASSED',
      durationMs: 420,
      message: 'Login completed'
    },
    {
      name: 'Get authenticated user',
      status: 'PASSED',
      durationMs: 210,
      message: 'User loaded'
    }
  ],
  evidence: {
    userId: 1,
    productsCount: 30,
    cartsCount: 1
  },
  errors: [],
  metadata: {
    generatedBy: 'APIFlow Guard',
    reportVersion: '1.0.0'
  },
  ...overrides
});

describe('ReportFormatter', () => {
  it('generates Markdown with title and summary fields', () => {
    const markdown = new ReportFormatter().toMarkdown(createReport());

    expect(markdown).toContain('# APIFlow Guard Report');
    expect(markdown).toContain('| Flow | AuthenticatedCartFlow |');
    expect(markdown).toContain('| Status | PASSED |');
    expect(markdown).toContain('| Duration | 1234ms |');
  });

  it('includes a steps table', () => {
    const markdown = new ReportFormatter().toMarkdown(createReport());

    expect(markdown).toContain('| Step | Status | Duration | Message |');
    expect(markdown).toContain('| Login | PASSED | 420ms | Login completed |');
  });

  it('includes evidence as JSON', () => {
    const markdown = new ReportFormatter().toMarkdown(createReport());

    expect(markdown).toContain('```json');
    expect(markdown).toContain('"productsCount": 30');
  });

  it('handles errors and empty errors', () => {
    const formatter = new ReportFormatter();

    expect(formatter.toMarkdown(createReport())).toContain('No errors.');
    expect(
      formatter.toMarkdown(
        createReport({
          status: 'FAILED',
          errors: ['Products list must not be empty']
        })
      )
    ).toContain('- Products list must not be empty');
  });

  it('handles empty steps', () => {
    const markdown = new ReportFormatter().toMarkdown(
      createReport({
        steps: [],
        summary: {
          totalSteps: 0,
          passedSteps: 0,
          failedSteps: 0,
          skippedSteps: 0,
          message: 'No steps'
        }
      })
    );

    expect(markdown).toContain('No steps recorded.');
  });

  it('sanitizes sensitive values', () => {
    const markdown = new ReportFormatter().toMarkdown(
      createReport({
        evidence: {
          accessToken: 'access-token',
          password: 'super-secret-password'
        },
        errors: ['Authorization: Bearer abc.def.ghi']
      })
    );

    expect(markdown).not.toContain('access-token');
    expect(markdown).not.toContain('super-secret-password');
    expect(markdown).toContain('***MASKED***');
    expect(markdown).toContain('Authorization: Bearer ***MASKED***');
  });

  it('escapes characters that break Markdown tables', () => {
    const markdown = new ReportFormatter().toMarkdown(
      createReport({
        steps: [
          {
            name: 'Login | Auth',
            status: 'PASSED',
            durationMs: 1,
            message: 'Line 1\nLine 2'
          }
        ]
      })
    );

    expect(markdown).toContain('Login \\| Auth');
    expect(markdown).toContain('Line 1<br>Line 2');
  });

  it('includes AI Failure Analysis when provided', () => {
    const analysis: FailureAnalysis = {
      flowName: 'AuthenticatedCartFlow',
      status: 'ANALYZED',
      severity: 'HIGH',
      confidence: 0.8,
      technicalSummary: 'Technical failure summary',
      businessSummary: 'Business failure summary',
      possibleRootCause: 'Likely service contract issue',
      impact: 'Business journey confidence is reduced',
      suggestedNextStep: 'Review the failed service response',
      evidence: {
        flowName: 'AuthenticatedCartFlow',
        status: 'FAILED',
        failedSteps: ['Get user carts'],
        errors: ['Authorization: Bearer abc.def.ghi'],
        durationMs: 1000,
        environment: 'test'
      },
      generatedBy: 'local-provider'
    };

    const markdown = new ReportFormatter().toMarkdown(createReport({ status: 'FAILED' }), analysis);

    expect(markdown).toContain('## AI Failure Analysis');
    expect(markdown).toContain('Technical failure summary');
    expect(markdown).not.toContain('abc.def.ghi');
  });

  it('omits AI Failure Analysis when not provided', () => {
    const markdown = new ReportFormatter().toMarkdown(createReport());

    expect(markdown).not.toContain('## AI Failure Analysis');
  });
});
