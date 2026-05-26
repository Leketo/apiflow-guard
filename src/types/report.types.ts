import type { AuthenticatedCartFlowResult, FlowStepResult } from './flow.types';

export type ReportStatus = 'PASSED' | 'FAILED';

export type ReportStepStatus = 'PASSED' | 'FAILED' | 'SKIPPED';

export interface ReportStep {
  readonly name: string;
  readonly status: ReportStepStatus;
  readonly durationMs?: number;
  readonly message?: string;
  readonly error?: string;
}

export interface ReportSummary {
  readonly totalSteps: number;
  readonly passedSteps: number;
  readonly failedSteps: number;
  readonly skippedSteps: number;
  readonly message: string;
}

export interface FlowReport {
  readonly id: string;
  readonly framework: 'APIFlow Guard';
  readonly flowName: string;
  readonly status: ReportStatus;
  readonly environment: string;
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly durationMs: number;
  readonly summary: ReportSummary;
  readonly steps: readonly ReportStep[];
  readonly evidence: Readonly<Record<string, unknown>>;
  readonly errors: readonly string[];
  readonly metadata: {
    readonly generatedBy: 'APIFlow Guard';
    readonly reportVersion: string;
  };
}

export interface BuildReportInput {
  readonly flowName: string;
  readonly status: ReportStatus;
  readonly environment: string;
  readonly startedAt: string | Date;
  readonly finishedAt: string | Date;
  readonly steps: readonly ReportStep[];
  readonly evidence?: Readonly<Record<string, unknown>>;
  readonly errors?: readonly unknown[];
}

export interface BuildReportFromFlowInput {
  readonly flowResult: AuthenticatedCartFlowResult;
  readonly environment: string;
  readonly evidence?: Readonly<Record<string, unknown>>;
  readonly errors?: readonly unknown[];
}

export type FlowStepReportInput = FlowStepResult;

export interface WrittenReport {
  readonly filePath: string;
  readonly fileName: string;
}
