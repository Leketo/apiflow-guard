import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { FlowReport, WrittenReport } from '../types/report.types';

export const REPORT_WRITER_MODULE = 'reportWriter' as const;

export interface ReportWriterConfig {
  readonly outputDir?: string;
}

export class ReportWriter {
  private readonly outputDir: string;

  constructor(config: ReportWriterConfig = {}) {
    this.outputDir = config.outputDir ?? path.resolve(process.cwd(), 'reports');
  }

  async write(report: FlowReport): Promise<WrittenReport> {
    return this.writeJson(report);
  }

  async writeJson(report: FlowReport): Promise<WrittenReport> {
    await mkdir(this.outputDir, { recursive: true });

    const fileName = `${this.toSafeFileName(report.id)}.json`;
    const filePath = path.join(this.outputDir, fileName);

    await writeFile(filePath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

    return {
      filePath,
      fileName
    };
  }

  async writeMarkdown(report: FlowReport, markdown: string): Promise<WrittenReport> {
    return this.writeTextFile(report, markdown, 'md');
  }

  async writeTextFile(
    report: FlowReport,
    content: string,
    extension: 'md' | 'html' | 'txt'
  ): Promise<WrittenReport> {
    await mkdir(this.outputDir, { recursive: true });

    const fileName = `${this.toSafeFileName(report.id)}.${extension}`;
    const filePath = path.join(this.outputDir, fileName);

    await writeFile(filePath, content.endsWith('\n') ? content : `${content}\n`, 'utf8');

    return {
      filePath,
      fileName
    };
  }

  private toSafeFileName(value: string): string {
    return value
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
}
