# Decisions

## Phase 0

- Build APIFlow Guard as a portfolio-grade API automation framework.
- Focus on real business flows instead of isolated endpoint checks.
- Use layered architecture to separate tests, flows, services, HTTP concerns, assertions, schemas, reporting, and AI analysis.

## Phase 1

- Use TypeScript with strict compiler settings.
- Use Vitest as the test runner.
- Add Axios, Zod, and dotenv as foundational dependencies.
- Preserve `reports/` with `.gitkeep` while ignoring generated reports.

## Phase 2

- Use Axios behind `ApiClient` instead of exposing Axios to higher layers.
- Normalize successful responses into `ApiResponse<T>`.
- Normalize HTTP, network, and unexpected failures into `ApiError`.
- Keep `ApiManager` as the facade future services and flows can call.

## Phase 3

- Use DummyJSON `/auth/login` and `/auth/me` for practice auth.
- Store tokens in memory only.
- Use `AuthMode` for authenticated, unauthenticated, and invalid-token cases.
- Defer refresh-token flow.

## Phase 4

- Add real services for users, products, and carts.
- Keep tests at the service boundary; service tests do not call `ApiClient` or Axios.
- Centralize paths in `endpoints.ts`.
- Use focused Zod schemas with `.passthrough()` for API flexibility.

## Phase 5

- Implement `AuthenticatedCartFlow` as the first business flow.
- Keep flow results structured and non-sensitive.
- Use reusable assertions for user, product, cart, and flow expectations.
- Keep one real DummyJSON flow test because the repo already uses controlled public API tests.

## Phase 6

- Start reporting with JSON files before richer presentation.
- Keep `ReportWriter` decoupled from flows.
- Sanitize evidence and errors before persistence.
- Use Node.js native filesystem APIs.

## Phase 7

- Use Markdown as the first human-readable report format because it works well in GitHub.
- Keep HTML pending to avoid presentation complexity.
- Upload `reports/` as GitHub Actions artifacts with `if: always()`.

## Phase 8

- Keep AI Failure Analyzer decoupled from flows and report persistence.
- Introduce provider interface from the start.
- Use deterministic local provider first.
- Sanitize reports before analysis and prompt construction.

## Phase 9

- Add OpenAI-compatible provider as the first optional real LLM integration.
- Use native `fetch` instead of an SDK dependency.
- Keep local provider as default and fallback.
- Read API key only from environment variables.
- Use mocked fetch in tests; no real LLM calls in CI.
- Parse provider responses defensively.

## Phase 10

- Prioritize presentation, DX, documentation, examples, and launch assets over new features.
- Keep README honest: implemented, optional, and planned capabilities are clearly separated.
- Prepare content assets without mentioning private systems, real customers, or secrets.
