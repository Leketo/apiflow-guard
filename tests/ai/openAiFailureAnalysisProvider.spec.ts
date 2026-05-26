import { describe, expect, it, vi } from 'vitest';
import { LocalFailureAnalysisProvider } from '../../src/ai/localFailureAnalysisProvider';
import {
  OpenAiFailureAnalysisProvider,
  type OpenAiFetch
} from '../../src/ai/openAiFailureAnalysisProvider';
import type { FlowReport } from '../../src/types/report.types';

const report: FlowReport = {
  id: 'report-id',
  framework: 'APIFlow Guard',
  flowName: 'AuthenticatedCartFlow',
  status: 'FAILED',
  environment: 'test',
  startedAt: '2026-01-01T00:00:00.000Z',
  finishedAt: '2026-01-01T00:00:01.000Z',
  durationMs: 1000,
  summary: {
    totalSteps: 1,
    passedSteps: 0,
    failedSteps: 1,
    skippedSteps: 0,
    message: 'Flow failed'
  },
  steps: [{ name: 'Get user carts', status: 'FAILED', message: 'Authorization: Bearer abc.def.ghi' }],
  evidence: {
    accessToken: 'access-token',
    userId: 1
  },
  errors: ['Expected carts'],
  metadata: {
    generatedBy: 'APIFlow Guard',
    reportVersion: '1.0.0'
  }
};

const successPayload = {
  choices: [
    {
      message: {
        content: JSON.stringify({
          severity: 'HIGH',
          confidence: 0.81,
          technicalSummary: 'Technical summary',
          businessSummary: 'Business summary',
          possibleRootCause: 'Root cause',
          impact: 'Impact',
          suggestedNextStep: 'Next step'
        })
      }
    }
  ]
};

const createProvider = (fetchMock: OpenAiFetch, fallbackProvider = new LocalFailureAnalysisProvider()) =>
  new OpenAiFailureAnalysisProvider(
    {
      apiKey: 'test-api-key',
      baseUrl: 'https://api.openai.test/v1',
      model: 'test-model',
      timeoutMs: 1000,
      fallbackProvider
    },
    { fetch: fetchMock }
  );

describe('OpenAiFailureAnalysisProvider', () => {
  it('builds request to OpenAI-compatible endpoint', async () => {
    const fetchMock = vi.fn<OpenAiFetch>(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => successPayload
    }));

    const analysis = await createProvider(fetchMock).analyze({ report });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    const body = JSON.parse(init?.body ?? '{}') as {
      model: string;
      messages: { role: string; content: string }[];
      response_format: { type: string };
    };

    expect(url).toBe('https://api.openai.test/v1/chat/completions');
    expect(init?.headers.Authorization).toBe('Bearer test-api-key');
    expect(body.model).toBe('test-model');
    expect(body.response_format).toEqual({ type: 'json_object' });
    expect(body.messages[1]?.content).toContain('AuthenticatedCartFlow');
    expect(body.messages[1]?.content).not.toContain('access-token');
    expect(body.messages[1]?.content).not.toContain('abc.def.ghi');
    expect(analysis.generatedBy).toBe('ai-provider');
    expect(analysis.technicalSummary).toBe('Technical summary');
  });

  it('parses response JSON inside markdown fences', async () => {
    const fetchMock = vi.fn<OpenAiFetch>(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => ({
        choices: [
          {
            message: {
              content: `\`\`\`json\n${JSON.stringify({
                ...JSON.parse(successPayload.choices[0].message.content),
                possibleRootCause: 'Fenced JSON root cause'
              })}\n\`\`\``
            }
          }
        ]
      })
    }));

    const analysis = await createProvider(fetchMock).analyze({ report });

    expect(analysis.possibleRootCause).toBe('Fenced JSON root cause');
  });

  it('uses fallback local provider on HTTP error', async () => {
    const fetchMock = vi.fn<OpenAiFetch>(async () => ({
      ok: false,
      status: 500,
      statusText: 'Server Error',
      json: async () => ({})
    }));

    const analysis = await createProvider(fetchMock).analyze({ report });

    expect(analysis.generatedBy).toBe('local-provider');
    expect(analysis.status).toBe('ANALYZED');
  });

  it('throws HTTP error without fallback', async () => {
    const fetchMock = vi.fn<OpenAiFetch>(async () => ({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: async () => ({})
    }));
    const provider = new OpenAiFailureAnalysisProvider(
      {
        apiKey: 'test-api-key',
        baseUrl: 'https://api.openai.test/v1',
        model: 'test-model',
        timeoutMs: 1000
      },
      { fetch: fetchMock }
    );

    await expect(provider.analyze({ report })).rejects.toThrow(
      'OpenAI-compatible provider request failed with status 401 Unauthorized'
    );
  });

  it('uses fallback local provider on timeout', async () => {
    const abortError = new Error('aborted');
    abortError.name = 'AbortError';
    const fetchMock = vi.fn<OpenAiFetch>(async () => {
      throw abortError;
    });

    const analysis = await createProvider(fetchMock).analyze({ report });

    expect(analysis.generatedBy).toBe('local-provider');
  });
});
