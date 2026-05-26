# Architecture

APIFlow Guard is organized around layered responsibilities. Each layer has a narrow reason to exist and hides implementation details from the layer above it.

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
  Config[Environment + Endpoints] --> ApiManager
```

## Core HTTP

- `ApiClient` owns Axios integration, timeouts, request duration, response normalization, and error normalization.
- `ApiManager` is the facade used by services and resolves auth headers through `AuthMode` and `TokenStore`.
- Higher layers receive `ApiResponse<T>` and `ApiError`, not Axios objects.

## Auth

```text
AuthService -> ApiManager -> ApiClient -> DummyJSON Auth API
AuthService -> TokenStore
ApiManager -> TokenStore
```

`AuthService` handles login, current-user lookup, and logout. `TokenStore` keeps tokens in memory only. `AuthMode` supports authenticated, unauthenticated, and invalid-token scenarios.

## Service Layer

```text
Test/Flow -> UserService/ProductService/CartService -> ApiManager
```

Services expose endpoint operations in domain language and validate external responses with focused Zod schemas. Services are not flows; they are reusable API capabilities.

## Flow Layer

```text
Test -> AuthenticatedCartFlow -> AuthService + UserService + ProductService + CartService
```

Flows coordinate services, execute steps in business order, apply assertions, and return a typed result with step status, duration, error summary, and non-sensitive evidence.

## Reporting

```mermaid
flowchart LR
  FlowResult[Flow Result] --> Builder[ReportBuilder]
  Builder --> Sanitizer[ReportSanitizer]
  Sanitizer --> Formatter[ReportFormatter]
  Formatter --> Writer[ReportWriter]
  Writer --> Artifact[JSON/Markdown/CI Artifact]
```

- `ReportBuilder` creates the structured `FlowReport`.
- `ReportSanitizer` protects sensitive data before persistence or display.
- `ReportFormatter` converts reports into readable Markdown.
- `ReportWriter` persists JSON, Markdown, or future text formats.

Reporting does not execute business logic.

## AI Failure Analyzer

```mermaid
flowchart TD
  Report[FlowReport] --> Analyzer[AiFailureAnalyzer]
  Analyzer --> Provider[FailureAnalysisProvider]
  Provider --> Local[LocalFailureAnalysisProvider]
  Provider --> OpenAI[OpenAiFailureAnalysisProvider optional]
  OpenAI --> Api[OpenAI-compatible API]
  Local --> Analysis[FailureAnalysis]
  Api --> Analysis
```

- `AiFailureAnalyzer` interprets sanitized reports.
- `FailureAnalysisProvider` is the provider boundary.
- `LocalFailureAnalysisProvider` is deterministic and default.
- `OpenAiFailureAnalysisProvider` is optional and uses env-based API key config.
- `FailureAnalysisResponseParser` normalizes imperfect provider responses.

External AI is never required for local development or CI.
