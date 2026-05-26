import { FailureAnalysisPromptBuilder } from './failureAnalysisPromptBuilder';
import { FailureAnalysisResponseParser } from './failureAnalysisResponseParser';
import type {
  FailureAnalysis,
  FailureAnalysisInput,
  FailureAnalysisProvider,
  OpenAiChatMessage,
  OpenAiProviderOptions
} from '../types/ai.types';

export type OpenAiFetch = (
  input: string,
  init: {
    method: 'POST';
    headers: Record<string, string>;
    body: string;
    signal?: AbortSignal;
  }
) => Promise<{
  readonly ok: boolean;
  readonly status: number;
  readonly statusText: string;
  readonly json: () => Promise<unknown>;
  readonly text?: () => Promise<string>;
}>;

interface OpenAiChatCompletionResponse {
  readonly choices?: readonly {
    readonly message?: {
      readonly content?: string;
    };
  }[];
}

export interface OpenAiFailureAnalysisProviderDependencies {
  readonly fetch?: OpenAiFetch;
  readonly promptBuilder?: FailureAnalysisPromptBuilder;
  readonly parser?: FailureAnalysisResponseParser;
}

export class OpenAiFailureAnalysisProvider implements FailureAnalysisProvider {
  private readonly fetch: OpenAiFetch;
  private readonly promptBuilder: FailureAnalysisPromptBuilder;
  private readonly parser: FailureAnalysisResponseParser;

  constructor(
    private readonly options: OpenAiProviderOptions,
    dependencies: OpenAiFailureAnalysisProviderDependencies = {}
  ) {
    if (!options.apiKey) {
      throw new Error('AI_OPENAI_API_KEY is required when using the OpenAI provider');
    }

    this.fetch = dependencies.fetch ?? fetch;
    this.promptBuilder = dependencies.promptBuilder ?? new FailureAnalysisPromptBuilder();
    this.parser = dependencies.parser ?? new FailureAnalysisResponseParser();
  }

  async analyze(input: FailureAnalysisInput): Promise<FailureAnalysis> {
    try {
      const prompt = this.promptBuilder.build(input.report);
      const messages: OpenAiChatMessage[] = [
        {
          role: 'system',
          content:
            'You are an API test failure analyst. Return only JSON with severity, confidence, technicalSummary, businessSummary, possibleRootCause, impact, and suggestedNextStep.'
        },
        {
          role: 'user',
          content: prompt
        }
      ];
      const response = await this.requestChatCompletion(messages);
      const content = response.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error('OpenAI-compatible provider returned an empty analysis response');
      }

      return this.parser.parse(content, input.report);
    } catch (error) {
      if (this.options.fallbackProvider) {
        return this.options.fallbackProvider.analyze(input);
      }

      throw error;
    }
  }

  private async requestChatCompletion(
    messages: readonly OpenAiChatMessage[]
  ): Promise<OpenAiChatCompletionResponse> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.options.timeoutMs);
    const url = `${this.options.baseUrl.replace(/\/$/, '')}/chat/completions`;

    try {
      const response = await this.fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.options.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.options.model,
          messages,
          temperature: 0.2,
          response_format: { type: 'json_object' }
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(
          `OpenAI-compatible provider request failed with status ${response.status} ${response.statusText}`
        );
      }

      return (await response.json()) as OpenAiChatCompletionResponse;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`OpenAI-compatible provider request timed out after ${this.options.timeoutMs}ms`);
      }

      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
}
