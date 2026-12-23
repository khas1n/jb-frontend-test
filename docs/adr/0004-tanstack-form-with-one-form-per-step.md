# TanStack Form, with one small form for each step

Each step is its own form with one field, built by `AnswerStep`. Enter and the arrow button both submit the step, and only the step on screen is validated. TanStack Form decides when to validate: nothing before the first submit, then on every change, so an error disappears as soon as it is fixed. The rules are one Zod schema in `features/answers`. TanStack Form takes it as it is, the type of the answers comes from it, and it is tested without a browser.

## Considered Options

- One form around both steps: needs extra code to validate only the visible part.
- `useState` and our own checks: enough for two fields, but we would write the "quiet first, helpful later" timing ourselves.
- Plain functions instead of Zod: enough for two short rules, but the type and the rules would then be written twice.
