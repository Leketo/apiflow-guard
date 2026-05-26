# Flows

## Authenticated Cart Flow

`AuthenticatedCartFlow` is the first implemented business flow. It validates a realistic authenticated API journey against DummyJSON without making tests manually stitch endpoints together.

## Steps

1. Login.
2. Get authenticated user.
3. Get products.
4. Get user carts.
5. Build non-sensitive summary.

## Services Involved

- `AuthService`
- `UserService`
- `ProductService`
- `CartService`

## Validations

- Login returns an authenticated session.
- Authenticated user matches the login session.
- Products list is not empty and products have required fields.
- Carts response has valid cart and cart product structure.

## Evidence Pipeline

```text
FlowResult -> FlowReport -> Markdown Report -> FailureAnalysis
                                      |-> local provider
                                      |-> optional OpenAI-compatible provider
```

The flow stays separate from `ReportWriter` and `AiFailureAnalyzer`. A runner, test, or future CLI decides whether to persist reports and whether to analyze failures.

## Not Included Yet

- HTML reports.
- Additional public API business flows.
- Advanced retry or recovery behavior.
- Dashboard UI.
