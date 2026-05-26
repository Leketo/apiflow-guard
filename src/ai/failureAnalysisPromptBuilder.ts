import type { FlowReport } from '../types/report.types';
import { ReportSanitizer } from '../reporting/reportSanitizer';

export interface FailureAnalysisPromptBuilderConfig {
  readonly sanitizer?: ReportSanitizer;
}

export class FailureAnalysisPromptBuilder {
  private readonly sanitizer: ReportSanitizer;

  constructor(config: FailureAnalysisPromptBuilderConfig = {}) {
    this.sanitizer = config.sanitizer ?? new ReportSanitizer();
  }

  build(report: FlowReport): string {
    const safeReport = this.sanitizer.sanitize(report);
    const failedSteps = safeReport.steps
      .filter((step) => step.status === 'FAILED')
      .map((step) => `- ${step.name}${step.message ? `: ${step.message}` : ''}`)
      .join('\n') || '- None recorded';
    const errors = safeReport.errors.map((error) => `- ${error}`).join('\n') || '- None recorded';

    return [
      'You are analyzing an API business flow failure.',
      '',
      'Flow:',
      safeReport.flowName,
      '',
      'Status:',
      safeReport.status,
      '',
      'Failed steps:',
      failedSteps,
      '',
      'Errors:',
      errors,
      '',
      'Evidence:',
      JSON.stringify(safeReport.evidence, null, 2),
      '',
      'Return structured output with:',
      '- technicalSummary',
      '- businessSummary',
      '- possibleRootCause',
      '- impact',
      '- suggestedNextStep',
      '- confidence'
    ].join('\n');
  }
}
