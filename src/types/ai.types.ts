import type { FlowReport } from './report.types';

export type FailureSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AiProviderName = 'local' | 'openai';

export type AiProviderFallback = 'local' | 'none';

export interface FailureAnalysisEvidence {
  readonly flowName: string;
  readonly status: string;
  readonly failedSteps: readonly string[];
  readonly errors: readonly string[];
  readonly durationMs: number;
  readonly environment: string;
}

export interface FailureAnalysis {
  readonly flowName: string;
  readonly status: 'ANALYZED' | 'SKIPPED';
  readonly severity: FailureSeverity;
  readonly confidence: number;
  readonly technicalSummary: string;
  readonly businessSummary: string;
  readonly possibleRootCause: string;
  readonly impact: string;
  readonly suggestedNextStep: string;
  readonly evidence: FailureAnalysisEvidence;
  readonly generatedBy: 'local-provider' | 'ai-provider';
}

export interface FailureAnalysisInput {
  readonly report: FlowReport;
}

export interface FailureAnalysisProvider {
  readonly analyze: (input: FailureAnalysisInput) => Promise<FailureAnalysis>;
}

export interface AiProviderConfig {
  readonly provider: AiProviderName;
  readonly fallbackProvider: AiProviderFallback;
  readonly apiKey?: string;
  readonly baseUrl: string;
  readonly model: string;
  readonly timeoutMs: number;
}

export interface OpenAiChatMessage {
  readonly role: 'system' | 'user' | 'assistant';
  readonly content: string;
}

export interface OpenAiProviderOptions {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly model: string;
  readonly timeoutMs: number;
  readonly fallbackProvider?: FailureAnalysisProvider;
}
