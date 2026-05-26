import type { FailureAnalysis, FailureSeverity } from '../types/ai.types';
import type { FlowReport } from '../types/report.types';
import { ReportSanitizer } from '../reporting/reportSanitizer';

export class FailureAnalysisResponseParser {
  private readonly sanitizer = new ReportSanitizer();

  parse(text: string, report: FlowReport): FailureAnalysis {
    const parsed = this.parseJsonObject(text);
    const safeParsed = this.sanitizer.sanitize(parsed);

    return this.sanitizer.sanitize({
      flowName: report.flowName,
      status: 'ANALYZED',
      severity: this.normalizeSeverity(safeParsed.severity),
      confidence: this.normalizeConfidence(safeParsed.confidence),
      technicalSummary: this.getString(safeParsed.technicalSummary, 'No technical summary was provided.'),
      businessSummary: this.getString(safeParsed.businessSummary, 'No business summary was provided.'),
      possibleRootCause: this.getString(
        safeParsed.possibleRootCause,
        'The provider did not identify a root cause.'
      ),
      impact: this.getString(safeParsed.impact, 'The provider did not identify business impact.'),
      suggestedNextStep: this.getString(
        safeParsed.suggestedNextStep,
        'Review the failed steps and sanitized evidence.'
      ),
      evidence: {
        flowName: report.flowName,
        status: report.status,
        failedSteps: report.steps
          .filter((step) => step.status === 'FAILED')
          .map((step) => step.name),
        errors: report.errors,
        durationMs: report.durationMs,
        environment: report.environment
      },
      generatedBy: 'ai-provider'
    });
  }

  private parseJsonObject(text: string): Record<string, unknown> {
    const jsonText = this.extractJson(text);

    try {
      const parsed = JSON.parse(jsonText) as unknown;

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('LLM response JSON must be an object');
      }

      return parsed as Record<string, unknown>;
    } catch (error) {
      throw new Error(
        `Unable to parse LLM failure analysis response: ${
          error instanceof Error ? error.message : 'unknown parser error'
        }`
      );
    }
  }

  private extractJson(text: string): string {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return fenced[1].trim();
    }

    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');

    if (start >= 0 && end > start) {
      return text.slice(start, end + 1);
    }

    return text.trim();
  }

  private normalizeSeverity(value: unknown): FailureSeverity {
    return value === 'LOW' || value === 'MEDIUM' || value === 'HIGH' || value === 'CRITICAL'
      ? value
      : 'MEDIUM';
  }

  private normalizeConfidence(value: unknown): number {
    const numeric = typeof value === 'number' ? value : Number(value);

    if (!Number.isFinite(numeric)) {
      return 0.5;
    }

    return Math.min(1, Math.max(0, numeric));
  }

  private getString(value: unknown, fallback: string): string {
    return typeof value === 'string' && value.trim().length > 0 ? value : fallback;
  }
}
