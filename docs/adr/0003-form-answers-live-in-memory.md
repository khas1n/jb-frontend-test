# Form answers live in memory

The first name and email travel from `/form` to `/result` through React Context. We do not write an email address to browser storage, and the server and browser always render the same markup. A refresh on `/result` loses the answers, so that page sends the visitor back to `/form`.

## Considered Options

- `sessionStorage`: survives a refresh, but keeps personal data in the browser and needs extra code to avoid a hydration mismatch.
- URL parameters: would put an email address in the browser history and server logs.
