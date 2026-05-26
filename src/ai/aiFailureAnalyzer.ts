import type { FailureAnalysis, FailureAnalysisProvider } from '../types/ai.types';
import type { FlowReport } from '../types/report.types';
import { ReportSanitizer } from '../reporting/reportSanitizer';
import { LocalFailureAnalysisProvider } from './localFailureAnalysisProvider';

export interface AiFailureAnalyzerConfig {
  readonly provider?: FailureAnalysisProvider;
  readonly sanitizer?: ReportSanitizer;
}

export class AiFailureAnalyzer {
  private readonly provider: FailureAnalysisProvider;
  private readonly sanitizer: ReportSanitizer;

  constructor(config: AiFailureAnalyzerConfig = {}) {
    this.provider = config.provider ?? new LocalFailureAnalysisProvider();
    this.sanitizer = config.sanitizer ?? new ReportSanitizer();
  }

  async analyze(report: FlowReport): Promise<FailureAnalysis> {
    const sanitizedReport = this.sanitizer.sanitize(report);
    const analysis = await this.provider.analyze({ report: sanitizedReport });

    return this.sanitizer.sanitize(analysis);
  }
}
