# Reporting Demo

Generate demo JSON and Markdown reports:

```bash
npm run report:demo
```

Outputs are written to `reports/`:

- `*.json`
- `*.md`

Reports include:

- flow name,
- status,
- duration,
- steps,
- sanitized evidence,
- errors,
- metadata.

Generated reports are ignored by Git.
