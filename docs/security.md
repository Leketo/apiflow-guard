# Security

APIFlow Guard is designed to be safe by default for demos, CI, and portfolio use.

## Secrets

- `.env` is ignored by Git.
- `.env.example` contains only safe public defaults.
- API keys are read from environment variables only.
- API keys are not logged or persisted.
- Generated reports are ignored by Git.

## Sanitization

Reports and AI prompts are sanitized before persistence or provider analysis. The sanitizer masks:

- passwords,
- tokens,
- access tokens,
- refresh tokens,
- authorization headers,
- API keys,
- secrets,
- JWT-like values.

## AI Providers

- `AI_PROVIDER=local` is the default.
- The local provider requires no API key and performs deterministic analysis.
- The OpenAI-compatible provider is optional.
- Tests do not call external LLM APIs.
- Missing OpenAI API key can fall back to the local provider.

## Reporting Issues

If you find a security issue, do not include secrets in the report. Describe the behavior, reproduction steps, and expected safe behavior.
