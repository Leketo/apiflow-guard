# V1 Architecture Diagram

```mermaid
flowchart TD
  Test[Test] --> Flow[Business Flow]
  Flow --> Service[Service Layer]
  Service --> ApiManager[ApiManager]
  ApiManager --> ApiClient[ApiClient]
  ApiClient --> ExternalApi[External API]

  Auth[AuthService + TokenStore] --> ApiManager
  Assertions[Assertions] --> Flow
  Schemas[Zod Schemas] --> Service
  Config[Environment + Endpoints] --> ApiManager
  Flow --> Reporting[Reporting]
  Reporting --> AI[AI Failure Analyzer optional]
```
