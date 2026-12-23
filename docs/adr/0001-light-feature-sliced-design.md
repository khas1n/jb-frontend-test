# Light Feature-Sliced Design

Replaced by [ADR 0006](0006-folders-by-feature.md).

The app has four screens, so we use four layers, `app`, `views`, `features` and `shared`, and each layer imports only from the layers below it. We leave out `widgets` and `entities` because they would be almost empty. The screen layer is called `views` because Next.js reads `src/pages` as the Pages Router.

## Considered Options

- Full Feature-Sliced Design: more folders than the app needs.
- `app`, `components`, `lib`: simpler, but nothing says which part may import which.
