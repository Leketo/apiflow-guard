import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const framework = 'APIFlow Guard';
const startedAt = new Date();
const finishedAt = new Date(startedAt.getTime() + 1750);
const safeTimestamp = startedAt.toISOString().replace(/[:.]/g, '-');
const id = `authenticated-cart-flow-failed-demo-${safeTimestamp}`;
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
      message: 'Expected user carts to contain valid cart products',
      error: 'Expected user carts to contain valid cart products'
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

const analysis = {
  flowName: report.flowName,
  status: 'ANALYZED',
  severity: 'HIGH',
  confidence: 0.78,
  technicalSummary: 'The flow failed during: Get user carts.',
  businessSummary:
    'The automated business validation did not complete successfully and should be reviewed before trusting this API journey.',
  possibleRootCause: 'Likely related to: Expected user carts to contain valid cart products',
  impact:
    'AuthenticatedCartFlow did not complete as expected, which may block confidence in the validated business journey.',
  suggestedNextStep:
    'Review the "Get user carts" step, its service call, and the sanitized evidence attached to the report.',
  evidence: {
    flowName: report.flowName,
    status: report.status,
    failedSteps: ['Get user carts'],
    errors: report.errors,
    durationMs: report.durationMs,
    environment: report.environment
  },
  generatedBy: 'local-provider'
};

const markdown = [
  `# ${framework} Report`,
  '',
  '## Summary',
  '',
  '| Field | Value |',
  '|---|---|',
  `| Flow | ${report.flowName} |`,
  `| Status | ${report.status} |`,
  `| Environment | ${report.environment} |`,
  `| Duration | ${report.durationMs}ms |`,
  '',
  '## Steps',
  '',
  '| Step | Status | Duration | Message |',
  '|---|---|---:|---|',
  ...report.steps.map(
    (step) => `| ${step.name} | ${step.status} | ${step.durationMs}ms | ${step.message} |`
  ),
  '',
  '## Evidence',
  '',
  '```json',
  JSON.stringify(report.evidence, null, 2),
  '```',
  '',
  '## Errors',
  '',
  ...report.errors.map((error) => `- ${error}`),
  '',
  '## AI Failure Analysis',
  '',
  `Severity: ${analysis.severity}`,
  `Confidence: ${analysis.confidence}`,
  '',
  '### Technical Summary',
  analysis.technicalSummary,
  '',
  '### Business Summary',
  analysis.businessSummary,
  '',
  '### Possible Root Cause',
  analysis.possibleRootCause,
  '',
  '### Impact',
  analysis.impact,
  '',
  '### Suggested Next Step',
  analysis.suggestedNextStep,
  ''
].join('\n');

await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, `${id}.json`), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
await writeFile(
  path.join(outputDir, `${id}.analysis.json`),
  `${JSON.stringify(analysis, null, 2)}\n`,
  'utf8'
);
await writeFile(path.join(outputDir, `${id}.analysis.md`), markdown, 'utf8');

console.log(`${framework} demo analysis generated:`);
console.log(path.join('reports', `${id}.json`));
console.log(path.join('reports', `${id}.analysis.json`));
console.log(path.join('reports', `${id}.analysis.md`));
