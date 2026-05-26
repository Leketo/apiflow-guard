import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const framework = 'APIFlow Guard';

if (!process.env.AI_OPENAI_API_KEY) {
  console.log(
    'OpenAI provider not configured. Use AI_PROVIDER=local or set AI_OPENAI_API_KEY to run a real provider demo.'
  );
  process.exit(0);
}

const baseUrl = process.env.AI_OPENAI_BASE_URL ?? 'https://api.openai.com/v1';
const model = process.env.AI_OPENAI_MODEL ?? 'gpt-4o-mini';
const startedAt = new Date();
const finishedAt = new Date(startedAt.getTime() + 1750);
const safeTimestamp = startedAt.toISOString().replace(/[:.]/g, '-');
const id = `authenticated-cart-flow-openai-demo-${safeTimestamp}`;
const outputDir = path.resolve(process.cwd(), 'reports');

const report = {
  id,
  framework,
  flowName: 'AuthenticatedCartFlow',
  status: 'FAILED',
  environment: 'demo',
  startedAt: startedAt.toISOString(),
  finishedAt: finishedAt.toISOString(),
  durationMs: finishedAt.getTime() - startedAt.getTime(),
  summary: {
    totalSteps: 4,
    passedSteps: 3,
    failedSteps: 1,
    skippedSteps: 0,
    message: 'AuthenticatedCartFlow completed with failures'
  },
  steps: [
    { name: 'Login', status: 'PASSED', durationMs: 250, message: 'Login completed' },
    { name: 'Get authenticated user', status: 'PASSED', durationMs: 180, message: 'User loaded' },
    { name: 'Get products', status: 'PASSED', durationMs: 320, message: 'Products loaded' },
    {
      name: 'Get user carts',
      status: 'FAILED',
      durationMs: 480,
      message: 'Expected user carts to contain valid cart products'
    }
  ],
  evidence: {
    authenticatedUserId: 1,
    authenticatedUsername: 'demo-user',
    productsCount: 30,
    cartsCount: 0,
    totalCartProducts: 0
  },
  errors: ['Expected user carts to contain valid cart products'],
  metadata: {
    generatedBy: framework,
    reportVersion: '1.0.0'
  }
};

const prompt = [
  'You are analyzing an API business flow failure.',
  '',
  `Flow:\n${report.flowName}`,
  '',
  `Status:\n${report.status}`,
  '',
  'Failed steps:',
  '- Get user carts: Expected user carts to contain valid cart products',
  '',
  'Errors:',
  '- Expected user carts to contain valid cart products',
  '',
  'Evidence:',
  JSON.stringify(report.evidence, null, 2),
  '',
  'Return JSON with severity, confidence, technicalSummary, businessSummary, possibleRootCause, impact, and suggestedNextStep.'
].join('\n');

const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${process.env.AI_OPENAI_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model,
    messages: [
      {
        role: 'system',
        content:
          'You are an API test failure analyst. Return only JSON with severity, confidence, technicalSummary, businessSummary, possibleRootCause, impact, and suggestedNextStep.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.2,
    response_format: { type: 'json_object' }
  })
});

if (!response.ok) {
  console.log(`OpenAI-compatible provider demo failed with status ${response.status}.`);
  process.exit(0);
}

const payload = await response.json();
const content = payload?.choices?.[0]?.message?.content;

if (!content) {
  console.log('OpenAI-compatible provider returned an empty response.');
  process.exit(0);
}

await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, `${id}.json`), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
await writeFile(path.join(outputDir, `${id}.openai.analysis.json`), `${content}\n`, 'utf8');

console.log(`${framework} OpenAI-compatible demo analysis generated:`);
console.log(path.join('reports', `${id}.json`));
console.log(path.join('reports', `${id}.openai.analysis.json`));
