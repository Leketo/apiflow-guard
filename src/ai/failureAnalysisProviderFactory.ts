import type { AiProviderConfig, FailureAnalysisProvider } from '../types/ai.types';
import { environment } from '../config/environment';
import { LocalFailureAnalysisProvider } from './localFailureAnalysisProvider';
import { OpenAiFailureAnalysisProvider } from './openAiFailureAnalysisProvider';

export const createFailureAnalysisProvider = (
  config: AiProviderConfig = {
    provider: environment.ai.provider,
    fallbackProvider: environment.ai.fallbackProvider,
    apiKey: environment.ai.openAiApiKey,
    baseUrl: environment.ai.openAiBaseUrl,
    model: environment.ai.openAiModel,
    timeoutMs: environment.ai.requestTimeoutMs
  }
): FailureAnalysisProvider => {
  if (config.provider === 'local') {
    return new LocalFailureAnalysisProvider();
  }

  if (config.provider === 'openai') {
    if (!config.apiKey) {
      if (config.fallbackProvider === 'local') {
        return new LocalFailureAnalysisProvider();
      }

      throw new Error('AI_OPENAI_API_KEY is required when AI_PROVIDER=openai and fallback is none');
    }

    return new OpenAiFailureAnalysisProvider({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
      timeoutMs: config.timeoutMs,
      fallbackProvider:
        config.fallbackProvider === 'local' ? new LocalFailureAnalysisProvider() : undefined
    });
  }

  throw new Error(`Unsupported AI provider: ${String(config.provider)}`);
};
