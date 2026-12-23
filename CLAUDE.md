# Juicebox frontend test

Rules for everyone who works on this code, with or without Claude. The README explains how to run it, `GLOSSARY.md` the terms, and `docs/adr/` the bigger decisions.

## Agents

Delegate only when it saves the main session's context or needs fresh eyes. A small edit stays in the main session. A brief names the files, the goal and the checks.

| Agent             | Model  | Use for                                                               | Changes code |
| ----------------- | ------ | --------------------------------------------------------------------- | ------------ |
| `scout`           | haiku  | finding facts in the code, the docs or the saved Figma data           | no           |
| `implementer`     | opus   | one small task whose decisions are already made                       | yes          |
| `verifier`        | haiku  | running the checks, measuring and taking screenshots                  | no           |
| `reviewer`        | sonnet | one code review per finished screen: bugs, accessibility, readability | no           |
| `design-reviewer` | opus   | one design review per finished screen, from the shots of the verifier | no           |

- The main session keeps the decisions, the explanations and the final review. A person is responsible for every change.
- The agent that builds something never approves it.
- One writer at a time for the same files.

## From idea to merge

Load a skill only at its step. Where a skill differs from these rules, these rules win.

| Step                                                                                   | Who                           | Skill                                                        |
| -------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------ |
| 1. Plan: talk through open decisions, write an ADR when one is due                     | main session                  | `grilling`, `grill-with-docs`, `domain-modeling`             |
| 2. Build in small parts                                                                | main session or `implementer` | `ui-sdk` for controls, `tdd` for logic, `animate` for motion |
| 3. Verify: run the checks, measure against Figma, take the shots, worst cases included | `verifier`                    | none                                                         |
| 4. Review code and design in parallel, on the same finished state                      | `reviewer`, `design-reviewer` | named in the agent                                           |
| 5. Fix: check each finding first, fix what is real, check again only what changed      | main session                  | `diagnosing-bugs` when the cause is unclear                  |
| 6. Explain: a line that nobody can explain is not ready                                | main session and a person     | none                                                         |
| 7. Merge after a person says yes                                                       | a person                      | none                                                         |

- Tokens, config and shared components skip step 4. The first screen that uses them covers the review.
- A second full review happens only when the layout changed.
- Before a deploy, run `fix-layout-shift` and `animation-performance` once on the whole app.
- When time runs short, drop extra polish first. Never drop accessibility, the requirements or step 6.
- A remark that comes up twice in a review becomes a rule here, or better, an ESLint rule or a test.

## Before a commit

- `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and `pnpm test` pass. Run `pnpm test:e2e` too when a page, the layout or the motion changed.
- Commit messages follow Conventional Commits. The body says why, in lines of at most 100 characters.
- A decision that is hard to turn back gets an ADR.
- Code, file names, commits, docs and screen copy are English.

## Branches and pull requests

- Nobody commits to `main` directly. Every branch starts from `main`, is named `feat/…`, `fix/…`, `test/…` or `docs/…`, and does one thing.
- Open a pull request with the template. Its title is a Conventional Commit, because a squash merge turns it into the commit on `main`.
- Merge with squash when the checks are green, and delete the branch.
- After a merge, every other open branch rebases on `main` and pushes with `--force-with-lease`. Never merge `main` into a branch.

## Structure

- `app` holds the routes, `features` the screens and the answers, `components` what several screens share, `lib` functions and hooks without a screen (ADR 0006).
- Imports go one way: `app`, `features`, `components`, `lib`. ESLint checks this.
- One folder for each feature and component: the code, `*.module.css`, `*.test.tsx`, `config-*.ts` when it has many settings, and an `index.ts`.
- `index.ts` names each export, no `export *`. Others import from it. Files in the same folder import each other directly, and a folder inside a feature has no index.
- Split a file when it does more than one job, not when it reaches a number of lines.

## Code

- Components are `const Name: FC<Props> = () => {}` with a named props interface. Generic components and hooks are `function` declarations. Exports are named, except where Next.js needs a default.
- A function takes at most one parameter. Two or more values go in one object with a named interface, so the order never matters. ESLint checks this. Callbacks whose signature a library or the browser decides are the exception.
- Code explains itself: first a better name, a named constant or a small function. No comment that repeats what the code, the name or the type says, also not in CSS and GLSL.
- A comment is only for what the code cannot show: a browser or library quirk, an accessibility rule, a unit or range, or a choice that looks wrong but is not. One short line.
- JSDoc goes on an exported function or a field only when its name and type leave a real question. One sentence, no `@param` or `@returns`.
- Files are kebab-case, components PascalCase. Reuse an existing type before writing a second union.
- Server Components by default. Put `'use client'` on the smallest part that needs it.
- `useEffect` is the last resort: derive during render, handle user actions in the event handler, reset with `key`. An effect only syncs with something outside React (GSAP, Lottie, Lenis) and always cleans up.
- Features use `components`, never `@ui-sdk/react` directly (ADR 0002). Read `node_modules/@ui-sdk/react/docs/llms.txt` before using a part. Do not import `@ui-sdk/core/web.css`; it restyles bare elements.

## Tests

- Think first: what does a visitor see, do and expect here, and what goes wrong for them? Write the test for that, not for the code.
- Every shared component and every feature has a unit test beside it (Vitest, Testing Library). Playwright covers what needs a real browser: the whole journey, layout, the phone keyboard, motion and axe. A part that only draws something needs no unit test.
- `describe` names the component or the situation ("when an answer is wrong"). `it` names what the visitor gets, as a sentence with its reason when that is not obvious ("keeps the cursor in the field"). No "works", "renders" or function names.
- Find elements by role and name, as a visitor or a screen reader does. Use `userEvent`. No snapshots, class names or internal state.
- Cover the mistake, the way back, the keyboard, the screen reader and reduced motion, not only the good path.
- One behaviour per test. Mock only what jsdom cannot do: the router, images, the cube. Shared fakes are in `src/testing`.
- A test must be able to fail: break the code on purpose once and see it go red.

## Styling

- CSS Modules and CSS variables. No Tailwind. Colour, type, space, radius and motion values come from tokens.
- Mobile first. Desktop is added later with `min-width` media queries, without rewriting the mobile rules.
- Use `:focus-visible`, `prefers-reduced-motion`, `dvh` and safe-area insets where they apply. Touch targets are at least 44px.

## Taste

- The design in Figma wins over personal taste. Match it first and measure with `getBoundingClientRect`, not by eye.
- One gutter per surface, one left edge per column, equal gaps between siblings.
- No reserved empty space, no boxes inside boxes, no filler. Say each thing once.
- An error sits directly under its field. Never disable a submit button to signal an invalid form.
- Colour never carries meaning alone. An icon-only button has a label.
- Check the longest name and email, an empty value, and 320, 375 and desktop widths.
- Animate transform and opacity. Every animation has a reduced-motion path. Motion must explain or give feedback; anything showy goes.
