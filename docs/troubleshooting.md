# Troubleshooting

## `npm install` fails

Probable cause: incompatible Node.js version or transient registry issue.

Solution: use Node.js 22.x and rerun `npm install`.

## `npm test` fails because of DummyJSON

Probable cause: network issue or public API outage.

Solution: rerun tests after checking connectivity. Unit tests for core, reporting, and AI do not require external API calls.

## `npm run typecheck` fails

Probable cause: TypeScript contract drift after changing types.

Solution: run `npm run typecheck`, inspect the first error, and update the affected type or test fixture.

## `npm run report:demo` does not generate files

Probable cause: missing write permission in `reports/`.

Solution: verify the repo directory is writable and rerun the command.

## `npm run analysis:demo:openai` says API key is missing

Probable cause: `AI_OPENAI_API_KEY` is not set.

Solution: set `AI_OPENAI_API_KEY` for a real provider demo, or use `npm run analysis:demo` for the local provider.

## Markdown report does not appear

Probable cause: generated reports are ignored by Git.

Solution: check the local `reports/` directory or the GitHub Actions artifact.

## CI does not upload artifacts

Probable cause: no files were generated or the workflow did not reach the artifact step.

Solution: inspect the `Generate demo report`, `Generate demo analysis`, and `Upload APIFlow Guard reports` steps.

## `AI_PROVIDER=openai` without fallback fails

Probable cause: `AI_PROVIDER_FALLBACK=none` and no API key is configured.

Solution: set `AI_OPENAI_API_KEY` or use `AI_PROVIDER_FALLBACK=local`.
