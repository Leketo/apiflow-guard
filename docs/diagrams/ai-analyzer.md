# AI Failure Analyzer

```mermaid
flowchart TD
  Report[FlowReport] --> Analyzer[AiFailureAnalyzer]
  Analyzer --> Factory[FailureAnalysisProviderFactory]
  Factory --> Local[LocalFailureAnalysisProvider]
  Factory --> OpenAI[OpenAiFailureAnalysisProvider optional]
  OpenAI --> API[OpenAI-compatible API]
  Local --> Analysis[FailureAnalysis]
  API --> Parser[FailureAnalysisResponseParser]
  Parser --> Analysis
  Analysis --> Markdown[Markdown Report Section]
```
