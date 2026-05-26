# Basic Authenticated Flow

`AuthenticatedCartFlow` validates a real authenticated API journey:

1. Login.
2. Load authenticated user.
3. Load products.
4. Load carts for the authenticated user.
5. Build a safe summary.

Run the flow through the test suite:

```bash
npm test
```

The flow itself does not write files. Reporting is handled separately by `ReportBuilder`, `ReportFormatter`, and `ReportWriter`.

Useful files:

- `src/flows/authenticatedCartFlow.ts`
- `tests/flows/authenticated-cart-flow.spec.ts`
- `src/assertions/*`
