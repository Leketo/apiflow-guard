import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ReportBuilder } from '../../src/reporting/reportBuilder';
import { ReportWriter } from '../../src/reporting/reportWriter';

let tempDirs: string[] = [];

describe('ReportWriter', () => {
  afterEach(async () => {
    await Promise.all(tempDirs.map((dir) => rm(dir, { recursive: true, force: true })));
    tempDirs = [];
  });

  it('writes pretty JSON to a temporary directory', async () => {
    const outputDir = await mkdtemp(path.join(os.tmpdir(), 'apiflow-report-'));
    tempDirs.push(outputDir);
    const report = new ReportBuilder().build({
      flowName: 'AuthenticatedCartFlow',
      status: 'PASSED',
      environment: 'test',
      startedAt: '2026-01-01T00:00:00.000Z',
      finishedAt: '2026-01-01T00:00:01.000Z',
      steps: []
    });

    const written = await new ReportWriter({ outputDir }).write(report);
    const content = await readFile(written.filePath, 'utf8');

    expect(written.fileName).toBe('authenticated-cart-flow-2026-01-01T00-00-00-000Z.json');
    expect(content).toContain('\n  "id":');
    expect(JSON.parse(content)).toMatchObject({
      id: report.id,
      flowName: report.flowName,
      status: report.status
    });
  });

  it('creates the output directory when it does not exist', async () => {
    const rootDir = await mkdtemp(path.join(os.tmpdir(), 'apiflow-report-root-'));
    tempDirs.push(rootDir);
    const outputDir = path.join(rootDir, 'nested', 'reports');
    const report = new ReportBuilder().build({
      flowName: 'Flow With Spaces',
      status: 'PASSED',
      environment: 'test',
      startedAt: '2026-01-01T00:00:00.000Z',
      finishedAt: '2026-01-01T00:00:01.000Z',
      steps: []
    });

    const written = await new ReportWriter({ outputDir }).write(report);

    expect(written.filePath).toContain(outputDir);
    expect(written.fileName).not.toMatch(/[\\/:*?"<>|]/);
  });

  it('writes Markdown in a temporary directory', async () => {
    const outputDir = await mkdtemp(path.join(os.tmpdir(), 'apiflow-report-md-'));
    tempDirs.push(outputDir);
    const report = new ReportBuilder().build({
      flowName: 'AuthenticatedCartFlow',
      status: 'PASSED',
      environment: 'test',
      startedAt: '2026-01-01T00:00:00.000Z',
      finishedAt: '2026-01-01T00:00:01.000Z',
      steps: []
    });

    const written = await new ReportWriter({ outputDir }).writeMarkdown(
      report,
      '# APIFlow Guard Report\n'
    );
    const content = await readFile(written.filePath, 'utf8');

    expect(written.fileName).toBe('authenticated-cart-flow-2026-01-01T00-00-00-000Z.md');
    expect(content).toBe('# APIFlow Guard Report\n');
  });
});
