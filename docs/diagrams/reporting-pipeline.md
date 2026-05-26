# Reporting Pipeline

```mermaid
flowchart LR
  FlowResult[Flow Result] --> Builder[ReportBuilder]
  Builder --> Sanitizer[ReportSanitizer]
  Sanitizer --> Formatter[ReportFormatter]
  Formatter --> Writer[ReportWriter]
  Writer --> Json[JSON Report]
  Writer --> Markdown[Markdown Report]
  Json --> Artifact[GitHub Actions Artifact]
  Markdown --> Artifact
```
