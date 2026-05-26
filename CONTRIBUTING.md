# Contributing

APIFlow Guard is currently a portfolio project, but contributions should follow the same bar as production code.

## Local Validation

```bash
npm install
npm run validate
```

## Guidelines

- Keep layers separated.
- Do not expose Axios outside `ApiClient`.
- Do not store secrets.
- Do not add external AI calls to tests.
- Prefer focused tests over broad fragile tests.
- Update docs when behavior changes.

## Pull Request Checklist

- `npm run typecheck` passes.
- `npm test` passes.
- Reports do not include secrets.
- README/docs remain honest about implemented versus planned features.
