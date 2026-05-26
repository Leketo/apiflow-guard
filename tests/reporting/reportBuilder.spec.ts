import { describe, expect, it } from 'vitest';
import { ReportBuilder } from '../../src/reporting/reportBuilder';
import { MASKED_VALUE } from '../../src/reporting/reportSanitizer';

describe('ReportBuilder', () => {
  it('builds a report with id and metadata', () => {
    const report = new ReportBuilder().build({
      flowName: 'AuthenticatedCartFlow',
      status: 'PASSED',
      environment: 'test',
      startedAt: new Date('2026-01-01T00:00:00.000Z'),
      finishedAt: new Date('2026-01-01T00:00:01.500Z'),
      steps: []
    });

    expect(report.id).toBe('authenticated-cart-flow-2026-01-01T00-00-00-000Z');
    expect(report.framework).toBe('APIFlow Guard');
    expect(report.metadata).toEqual({
      generatedBy: 'APIFlow Guard',
      reportVersion: '1.0.0'
    });
  });

  it('calculates durationMs', () => {
    const report = new ReportBuilder().build({
      flowName: 'Flow',
      status: 'PASSED',
      environment: 'test',
      startedAt: '2026-01-01T00:00:00.000Z',
      finishedAt: '2026-01-01T00:00:03.000Z',
      steps: []
    });

    expect(report.durationMs).toBe(3000);
  });

  it('calculates step summary', () => {
    const report = new ReportBuilder().build({
      flowName: 'Flow',
      status: 'FAILED',
      environment: 'test',
      startedAt: '2026-01-01T00:00:00.000Z',
      finishedAt: '2026-01-01T00:00:01.000Z',
      steps: [
        { name: 'one', status: 'PASSED' },
        { name: 'two', status: 'FAILED' },
        { name: 'three', status: 'SKIPPED' }
      ]
    });

    expect(report.summary).toMatchObject({
      totalSteps: 3,
      passedSteps: 1,
      failedSteps: 1,
      skippedSteps: 1,
      message: 'Flow completed with failures'
    });
  });

  it('sanitizes evidence', () => {
    const report = new ReportBuilder().build({
      flowName: 'Flow',
      status: 'PASSED',
      environment: 'test',
      startedAt: '2026-01-01T00:00:00.000Z',
      finishedAt: '2026-01-01T00:00:01.000Z',
      steps: [],
      evidence: {
        userId: 1,
        accessToken: 'access-token'
      }
    });

    expect(report.evidence).toEqual({
      userId: 1,
      accessToken: MASKED_VALUE
    });
  });

  it('converts errors to safe strings', () => {
    const report = new ReportBuilder().build({
      flowName: 'Flow',
      status: 'FAILED',
      environment: 'test',
      startedAt: '2026-01-01T00:00:00.000Z',
      finishedAt: '2026-01-01T00:00:01.000Z',
      steps: [],
      errors: [new Error('Authorization: Bearer abc.def.ghi'), { password: 'secret' }]
    });

    expect(report.errors[0]).toBe('Authorization: Bearer ***MASKED***');
    expect(report.errors[1]).toBe(`{"password":"${MASKED_VALUE}"}`);
  });

  it('formats a readable summary', () => {
    const builder = new ReportBuilder();
    const report = builder.build({
      flowName: 'AuthenticatedCartFlow',
      status: 'PASSED',
      environment: 'test',
      startedAt: '2026-01-01T00:00:00.000Z',
      finishedAt: '2026-01-01T00:00:01.000Z',
      steps: [{ name: 'Login', status: 'PASSED' }]
    });

    expect(builder.formatSummary(report, 'reports/report.json')).toContain(
      'Flow: AuthenticatedCartFlow'
    );
    expect(builder.formatSummary(report, 'reports/report.json')).toContain(
      'Report file: reports/report.json'
    );
  });
});
