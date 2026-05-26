# APIFlow Guard

> A production-minded API automation framework for validating business flows, not isolated requests.

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6e9f18)
![Node.js](https://img.shields.io/badge/Node.js-22.x-339933)
![License](https://img.shields.io/badge/License-MIT-blue)
<!-- Replace owner/repo after publishing: ![CI](https://github.com/owner/repo/actions/workflows/api-tests.yml/badge.svg) -->

APIFlow Guard validates real API journeys: auth, domain services, business flows, reporting, CI artifacts, and optional AI-assisted failure analysis.

## Problem

Many API checks stop at `200 OK`. That misses failures that only appear when endpoints are combined into real journeys: login, token handling, domain calls, cart state, reporting, and investigation after failure.

APIFlow Guard is built to avoid:

- fragile scripts with hardcoded URLs and tokens,
- manual Postman-only validation,
- tests that only assert status codes,
- reports that leak credentials,
- CI failures that require reading long logs,
- AI analysis that is mandatory, unsafe, or hard to test.

## What It Does

- Encapsulates Axios behind a framework-owned `ApiClient`.
- Uses `ApiManager` as a facade for auth-aware requests.
- Provides centralized auth with `AuthService`, `TokenStore`, and `AuthMode`.
- Exposes reusable domain services for users, products, and carts.
- Runs `AuthenticatedCartFlow` as a real business flow against DummyJSON.
- Generates sanitized JSON and Markdown reports.
- Uploads report artifacts from GitHub Actions.
- Analyzes failed reports with a deterministic local AI provider.
- Supports an optional OpenAI-compatible provider via env vars.

## Architecture

```mermaid
flowchart TD
  Test[Test] --> Flow[Business Flow]
  Flow --> Services[Service Layer]
  Services --> ApiManager[ApiManager]
  ApiManager --> ApiClient[ApiClient]
  ApiClient --> ExternalApi[External API]

  Auth[AuthService + TokenStore] --> ApiManager
  Assertions[Assertions] --> Flow
  Schemas[Zod Schemas] --> Services
```

### Reporting Pipeline

```mermaid
flowchart LR
  FlowResult[Flow Result] --> Builder[ReportBuilder]
  Builder --> Sanitizer[ReportSanitizer]
  Sanitizer --> Formatter[ReportFormatter]
  Formatter --> Writer[ReportWriter]
  Writer --> Artifact[CI Artifact]
```

### AI Failure Analysis

```mermaid
flowchart TD
  Report[FlowReport] --> Analyzer[AiFailureAnalyzer]
  Analyzer --> Factory[FailureAnalysisProvider]
  Factory --> Local[Local Provider]
  Factory --> OpenAI[OpenAI-compatible Provider optional]
  Local --> Analysis[FailureAnalysis]
  OpenAI --> Analysis
```

## Quickstart

```bash
npm install
cp .env.example .env
npm test
npm run typecheck
npm run report:demo
npm run analysis:demo
```

The project works without an API key. The local AI provider is the default.

## Optional OpenAI-Compatible Analysis

External AI is optional and disabled by default.

```bash
AI_PROVIDER=openai
AI_PROVIDER_FALLBACK=local
AI_OPENAI_API_KEY=your-api-key
AI_OPENAI_MODEL=gpt-4o-mini
AI_OPENAI_BASE_URL=https://api.openai.com/v1
```

Rules:

- `AI_PROVIDER=local` is the safe default.
- Tests never call external AI providers.
- Reports and prompts are sanitized before analysis.
- API keys are read from environment variables only.
- Missing API key falls back to local provider when configured.

## Available Scripts

| Script | Purpose |
|---|---|
| `npm test` | Run Vitest once. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run typecheck` | Run TypeScript without emitting files. |
| `npm run report:demo` | Generate demo JSON and Markdown reports. |
| `npm run analysis:demo` | Generate a failed demo report plus local analysis. |
| `npm run analysis:demo:openai` | Try OpenAI-compatible demo; exits clearly if no API key is configured. |
| `npm run validate` | Run typecheck, tests, report demo, and local analysis demo. |

## Project Structure

```text
src/
  ai/          Optional AI failure analysis providers and prompt/parser logic.
  assertions/ Reusable flow and domain assertions.
  auth/       AuthService, TokenStore, and AuthMode.
  config/     Environment and endpoint configuration.
  core/       ApiClient, ApiManager, ApiError, ApiResponse.
  flows/      Business flow orchestration.
  reporting/  Report builder, sanitizer, formatter, writer.
  schemas/    Zod schemas for external API responses.
  services/   Domain services for users, products, and carts.
  types/      Shared TypeScript contracts.
tests/        Unit, integration, service, flow, reporting, and AI tests.
docs/         Architecture, decisions, roadmap, troubleshooting, content assets.
examples/     Usage-focused examples.
reports/      Generated reports ignored by Git except .gitkeep.
```

## Demo Reports

Generated files are written to `reports/`:

- `*.json` structured report evidence.
- `*.md` human-readable Markdown report.
- `*.analysis.json` deterministic failure analysis.
- `*.analysis.md` Markdown report with analysis context.

Generated reports are ignored by Git.

## Testing Strategy

- Unit tests cover core HTTP, auth modes, token storage, reporting, and AI parser/provider behavior.
- Service tests call DummyJSON through services, not Axios directly.
- Flow tests cover mocked service behavior and one real DummyJSON flow.
- OpenAI-compatible provider tests use injected fetch mocks only.
- CI does not require secrets or external AI access.

## Security & Privacy

- `.env` is ignored.
- `.env.example` contains only safe public defaults.
- Reports sanitize tokens, passwords, authorization headers, API keys, secrets, and JWT-like values.
- Prompts are built from sanitized report data.
- API keys are never logged or persisted.
- Local AI analysis is the default and requires no key.

See [docs/security.md](docs/security.md).

## Roadmap

| Status | Item |
|---|---|
| Completed | Core HTTP, auth, services, business flow, JSON reports, Markdown reports, CI artifacts. |
| Completed | Local AI Failure Analyzer and optional OpenAI-compatible provider. |
| Planned | HTML report, more public API flows, contract testing, CLI, dashboard. |
| Backlog | Slack/Jira integrations, RAG over historical reports, trend analysis, Docker. |

See [docs/roadmap.md](docs/roadmap.md).

## Portfolio Angle

This project is inspired by common backend and QA pain: a flow can fail even when every individual endpoint looks healthy. APIFlow Guard demonstrates how to structure API automation like production software: layered design, typed boundaries, safe reporting, deterministic tests, CI artifacts, and optional AI that does not become a hard dependency.

## License

MIT. See [LICENSE](LICENSE).
