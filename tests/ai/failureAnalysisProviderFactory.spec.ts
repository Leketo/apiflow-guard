import { describe, expect, it } from 'vitest';
import { createFailureAnalysisProvider } from '../../src/ai/failureAnalysisProviderFactory';
import { LocalFailureAnalysisProvider } from '../../src/ai/localFailureAnalysisProvider';
import { OpenAiFailureAnalysisProvider } from '../../src/ai/openAiFailureAnalysisProvider';

const baseConfig = {
  fallbackProvider: 'local' as const,
  baseUrl: 'https://api.openai.test/v1',
  model: 'test-model',
  timeoutMs: 1000
};

describe('createFailureAnalysisProvider', () => {
  it('creates local provider by default config', () => {
    const provider = createFailureAnalysisProvider({
      ...baseConfig,
      provider: 'local'
    });

    expect(provider).toBeInstanceOf(LocalFailureAnalysisProvider);
  });

  it('creates OpenAI provider when API key exists', () => {
    const provider = createFailureAnalysisProvider({
      ...baseConfig,
      provider: 'openai',
      apiKey: 'test-api-key'
    });

    expect(provider).toBeInstanceOf(OpenAiFailureAnalysisProvider);
  });

  it('returns local provider when OpenAI key is missing and fallback is local', () => {
    const provider = createFailureAnalysisProvider({
      ...baseConfig,
      provider: 'openai'
    });

    expect(provider).toBeInstanceOf(LocalFailureAnalysisProvider);
  });

  it('fails clearly when OpenAI key is missing and fallback is none', () => {
    expect(() =>
      createFailureAnalysisProvider({
        ...baseConfig,
        provider: 'openai',
        fallbackProvider: 'none'
      })
    ).toThrow('AI_OPENAI_API_KEY is required');
  });
});
