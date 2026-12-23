# ui-sdk behind our own kit

We build controls on ui-sdk because it provides tested keyboard and ARIA behaviour without styles, so CSS Modules and CSS variables can match the design exactly. It is still in beta, so we pin the exact version, and only `components` imports it. An API change then touches one folder.

## Considered Options

- Native elements only: fewer dependencies, but we would wire up field labels and error messages ourselves.
