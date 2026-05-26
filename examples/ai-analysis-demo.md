# AI Analysis Demo

Generate a failed demo report with deterministic local analysis:

```bash
npm run analysis:demo
```

This does not require an API key and does not call external providers.

Optional OpenAI-compatible demo:

```bash
npm run analysis:demo:openai
```

Required environment variables for the optional real provider:

```bash
AI_PROVIDER=openai
AI_OPENAI_API_KEY=your-api-key
AI_OPENAI_MODEL=gpt-4o-mini
AI_OPENAI_BASE_URL=https://api.openai.com/v1
```

If no API key is configured, the command exits with a clear message.
