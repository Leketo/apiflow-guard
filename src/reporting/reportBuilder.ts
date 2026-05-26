import { FRAMEWORK_NAME } from '../config/environment';
import type {
  BuildReportFromFlowInput,
  BuildReportInput,
  FlowReport,
  ReportStatus,
  ReportStep,
  ReportSummary
} from '../types/report.types';
import { ReportSanitizer } from './reportSanitizer';

export const REPORT_BUILDER_MODULE = 'reportBuilder' as const;

const REPORT_VERSION = '1.0.0';

export interface ReportBuilderConfig {
  readonly sanitizer?: ReportSanitizer;
}

export class ReportBuilder {
  private readonly sanitizer: ReportSanitizer;

  constructor(config: ReportBuilderConfig = {}) {
    this.sanitizer = config.sanitizer ?? new ReportSanitizer();
  }

  build(input: BuildReportInput): FlowReport {
    const startedAt = this.toDate(input.startedAt);
    const finishedAt = this.toDate(input.finishedAt);
    const durationMs = Math.max(0, finishedAt.getTime() - startedAt.getTime());
    const steps = this.sanitizer.sanitize(input.steps);
    const errors = this.normalizeErrors(input.errors ?? []);
    const report: FlowReport = {
      id: this.buildReportId(input.flowName, startedAt),
      framework: FRAMEWORK_NAME,
      flowName: input.flowName,
      status: input.status,
      environment: input.environment,
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      durationMs,
      summary: this.buildSummary(input.flowName, input.status, steps),
      steps,
      evidence: this.sanitizer.sanitize(input.evidence ?? {}),
      errors,
      metadata: {
        generatedBy: FRAMEWORK_NAME,
        reportVersion: REPORT_VERSION
      }
    };

    return this.sanitizer.sanitize(report);
  }

  buildFromFlow(input: BuildReportFromFlowInput): FlowReport {
    return this.build({
      flowName: input.flowResult.flowName,
      status: input.flowResult.status,
      environment: input.environment,
      startedAt: input.flowResult.startedAt,
      finishedAt: input.flowResult.finishedAt,
      steps: input.flowResult.steps.map((step): ReportStep => ({
        name: step.name,
        status: step.status,
        durationMs: step.durationMs,
        message: step.message,
        error: step.status === 'FAILED' ? step.message : undefined
      })),
      evidence: {
        ...input.flowResult.summary,
        ...input.evidence
      },
      errors: input.errors ?? (input.flowResult.error ? [input.flowResult.error] : [])
    });
  }

  formatSummary(report: FlowReport, reportFile?: string): string {
    return [
      `${FRAMEWORK_NAME} Report`,
      `Flow: ${report.flowName}`,
      `Status: ${report.status}`,
      `Duration: ${report.durationMs}ms`,
      `Steps: ${report.summary.totalSteps} total, ${report.summary.passedSteps} passed, ${report.summary.failedSteps} failed, ${report.summary.skippedSteps} skipped`,
      reportFile ? `Report file: ${reportFile}` : undefined
    ]
      .filter((line): line is string => line !== undefined)
      .join('\n');
  }

  private buildSummary(
    flowName: string,
    status: ReportStatus,
    steps: readonly ReportStep[]
  ): ReportSummary {
    const passedSteps = steps.filter((step) => step.status === 'PASSED').length;
    const failedSteps = steps.filter((step) => step.status === 'FAILED').length;
    const skippedSteps = steps.filter((step) => step.status === 'SKIPPED').length;

    return {
      totalSteps: steps.length,
      passedSteps,
      failedSteps,
      skippedSteps,
      message:
        status === 'PASSED'
          ? `${flowName} completed successfully`
          : `${flowName} completed with failures`
    };
  }

  private normalizeErrors(errors: readonly unknown[]): readonly string[] {
    return errors.map((error) => {
      if (error instanceof Error) {
        return this.sanitizer.sanitize(error.message);
      }

      if (typeof error === 'string') {
        return this.sanitizer.sanitize(error);
      }

      return JSON.stringify(this.sanitizer.sanitize(error));
    });
  }

  private buildReportId(flowName: string, startedAt: Date): string {
    return `${this.toKebabCase(flowName)}-${this.toSafeTimestamp(startedAt)}`;
  }

  private toDate(value: string | Date): Date {
    return value instanceof Date ? value : new Date(value);
  }

  private toSafeTimestamp(date: Date): string {
    return date.toISOString().replace(/[:.]/g, '-');
  }

  private toKebabCase(value: string): string {
    return value
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase();
  }
}

export const buildFlowReport = (input: BuildReportInput): FlowReport => {
  return new ReportBuilder().build(input);
};
