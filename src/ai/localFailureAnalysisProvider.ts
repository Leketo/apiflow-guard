import type {
  FailureAnalysis,
  FailureAnalysisEvidence,
  FailureAnalysisInput,
  FailureSeverity
} from '../types/ai.types';
import type { FlowReport, ReportStep } from '../types/report.types';
import { ReportSanitizer } from '../reporting/reportSanitizer';

export class LocalFailureAnalysisProvider {
  private readonly sanitizer = new ReportSanitizer();

  async analyze(input: FailureAnalysisInput): Promise<FailureAnalysis> {
    const report = this.sanitizer.sanitize(input.report);
    const evidence = this.buildEvidence(report);

    if (report.status === 'PASSED') {
      return this.sanitizer.sanitize({
        flowName: report.flowName,
        status: 'SKIPPED',
        severity: 'LOW',
        confidence: 0.95,
        technicalSummary: 'No failed steps were detected.',
        businessSummary: 'The business flow completed successfully.',
        possibleRootCause: 'No failure was detected in the report.',
        impact: 'No immediate business impact was identified.',
        suggestedNextStep: 'No action required. Continue monitoring future executions.',
        evidence,
        generatedBy: 'local-provider'
      });
    }

    const failedSteps = this.getFailedSteps(report.steps);
    const primaryError = this.getPrimaryError(report, failedSteps);
    const hasEvidence = failedSteps.length > 0 || report.errors.length > 0;

    return this.sanitizer.sanitize({
      flowName: report.flowName,
      status: 'ANALYZED',
      severity: this.classifySeverity(report, failedSteps),
      confidence: hasEvidence ? 0.78 : 0.45,
      technicalSummary:
        failedSteps.length > 0
          ? `The flow failed during: ${failedSteps.map((step) => step.name).join(', ')}.`
          : 'The report is marked as failed, but no failed step was recorded.',
      businessSummary:
        'The automated business validation did not complete successfully and should be reviewed before trusting this API journey.',
      possibleRootCause: primaryError
        ? `Likely related to: ${primaryError}`
        : 'There is not enough evidence to identify a precise root cause.',
      impact: this.buildImpact(report, failedSteps),
      suggestedNextStep:
        failedSteps.length > 0
          ? `Review the "${failedSteps[0]?.name}" step, its service call, and the sanitized evidence attached to the report.`
          : 'Review the report errors and rerun the flow with additional step-level evidence if needed.',
      evidence,
      generatedBy: 'local-provider'
    });
  }

  private buildEvidence(report: FlowReport): FailureAnalysisEvidence {
    const failedSteps = this.getFailedSteps(report.steps).map((step) => step.name);

    return {
      flowName: report.flowName,
      status: report.status,
      failedSteps,
      errors: report.errors,
      durationMs: report.durationMs,
      environment: report.environment
    };
  }

  private getFailedSteps(steps: readonly ReportStep[]): readonly ReportStep[] {
    return steps.filter((step) => step.status === 'FAILED');
  }

  private getPrimaryError(report: FlowReport, failedSteps: readonly ReportStep[]): string | undefined {
    return (
      report.errors[0] ??
      failedSteps.find((step) => step.error)?.error ??
      failedSteps.find((step) => step.message)?.message
    );
  }

  private classifySeverity(report: FlowReport, failedSteps: readonly ReportStep[]): FailureSeverity {
    const criticalFlowPattern = /(checkout|payment|smart|critical)/i;

    if (criticalFlowPattern.test(report.flowName) || failedSteps.length >= 3) {
      return 'CRITICAL';
    }

    if (report.errors.length > 0) {
      return 'HIGH';
    }

    if (failedSteps.length > 0) {
      return 'MEDIUM';
    }

    return 'LOW';
  }

  private buildImpact(report: FlowReport, failedSteps: readonly ReportStep[]): string {
    if (failedSteps.length === 0 && report.errors.length === 0) {
      return 'The report indicates failure, but impact cannot be assessed from the available evidence.';
    }

    return `${report.flowName} did not complete as expected, which may block confidence in the validated business journey.`;
  }
}
