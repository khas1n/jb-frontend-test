# Juicebox frontend test

A short onboarding flow, built from a mobile design in Figma: a home page, a three-step walkthrough, a two-step form and a result page.

One cube connects the screens. It turns as you scroll the home page, turns with every slide, shrinks into the small mark above the form, and turns once more when the form is sent.

**Live: https://jb-frontend-test.vercel.app**

## Run it

You need Node 22.18 or newer and pnpm.

### With your agent

Copy this prompt into Claude Code, Cursor, Codex or another coding agent:

```text
Set up https://github.com/khas1n/jb-frontend-test on this computer and show me around.

1. Clone the repository, unless this folder already has it.
2. Check that Node is 22.18 or newer and that pnpm is installed. If one is missing, stop and ask me.
3. Read README.md and CLAUDE.md. CLAUDE.md has the rules for this code, also if you are not Claude.
4. Run pnpm install, then pnpm typecheck, pnpm lint and pnpm test. Show me what fails, and do not change code to fix it.
5. Start pnpm dev and give me the address.
6. Explain in a few sentences how the app is built and which files to read first.
```

### Or by hand

```bash
git clone https://github.com/khas1n/jb-frontend-test.git
cd jb-frontend-test
pnpm install
pnpm dev
```

Open http://localhost:3000. For the production build, run `pnpm build` and then `pnpm start`.

## Check it

| Command          | What it does                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `pnpm test`      | Tests for the features, the shared components, the validation and the motion (Vitest)    |
| `pnpm test:e2e`  | The whole flow on a phone and a desktop size, with axe accessibility checks (Playwright) |
| `pnpm lint`      | ESLint, including the import rules between layers                                        |
| `pnpm typecheck` | TypeScript in strict mode                                                                |

GitHub Actions runs everything except the Playwright tests on every push. Those need the installed browser and a drawn cube, so they run on a computer before a push.

The Playwright tests build the app first and use the Microsoft Edge that is already installed. To use Chrome, change `channel` in `playwright.config.ts`.

## How it is built

Next.js with the App Router, React 19, TypeScript, CSS Modules and CSS variables.

```
src/
  app/          routes, metadata and global styles
  features/     home, walkthrough, form, result and not found, and the shared answers
  components/   what several screens use, such as the button and the cube
  lib/          small functions and hooks without a screen
  styles/       design tokens and page transitions
  fonts/
  testing/      the router and motion setting that unit tests use
```

Each feature and component keeps its styles, tests and settings in its own folder, and others import only from its `index.ts`.
Imports go one way: `app`, `features`, `components`, `lib`. A function with two or more values takes one object with a named
interface, so the order never matters. ESLint checks all of this.

| Library        | Used for                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------ |
| GSAP           | Turning the cube, on its own and with the scroll                                           |
| Lottie         | The shape of the cube, frame by frame                                                      |
| WebGL          | Colours that flow inside that outline, with one small shader and no library                |
| Lenis          | Smooth scrolling on the home page                                                          |
| Swiper         | The walkthrough slides                                                                     |
| TanStack Form  | Form state, and when to validate                                                           |
| Zod            | The rules for the answers, and their type                                                  |
| ui-sdk         | Unstyled button and field parts. `components` wraps them, and no screen uses them directly |
| ViewTransition | Page changes. It is part of React, and a browser without it changes pages instantly        |

How the home scene works is in [docs/home-scene.md](docs/home-scene.md). Bigger decisions are in [docs/adr](docs/adr), and the terms used in the code are in [GLOSSARY.md](GLOSSARY.md).

## Good to know

**Design**

- At 390 x 665, the visible area in Figma, the position and size of the main elements match the design.
- The field of the form stands where Figma has it, above the keyboard. On a shorter screen it stands higher, so the keyboard never covers it and the page never jumps. The field has the focus when the page opens, but iOS shows its keyboard only after a tap on the field.
- Every page follows the height that the phone's browser really has (`dvh`), also after its bar hides during a scroll.
- Figma shows the walkthrough text half lit. I read that as one moment of an animation, so the text lights up in reading order and ends fully lit.
- The design is for phones only. On a larger screen, one media query raises a few design tokens, the form moves to the middle, and the opinions stand on both sides of the cube in the same order as in Figma.
- Error messages and the email line on the result page are not in the design. The email line is there because the brief asks for a summary of the input.
- "AI cant replace creativity" in Figma has an apostrophe here: "AI can’t".

**Behaviour**

- The button on the home page leads to the form through the walkthrough, in the order of the Figma screens. The brief asks for both.
- Each question of the form has its own address, `/form` and `/form?step=email`, so the back button of the browser goes one question back and keeps what is typed. The address holds the step and never an answer.
- The answers live in memory only. A refresh clears them, and the result page then sends you to the form.
- The design ends at the result, so its "Continue" clears the answers and goes back to the home page.
- The form is not sent to a server. The short turn of the cube stands in for that moment.

**Motion**

- The cube is an assistant that speaks the opinions. On a large screen they come out from behind it one after the other, and with every turn its light passes over them.
- The first screen is the one from Figma. With the scroll the letters of the opinions leave their places and form one ring around the cube, on a dark band of glass: many voices, one conversation. The opinion in front takes the light of the cube, the others and the title step back. The letters of the ring are a copy for the eye. Screen readers and search engines read the normal list.
- The design fits on one screen, so the scroll got a job: it turns the ring. Every opinion takes the same distance and one turn of the cube, so the rhythm stays the same. A long opinion gets two lines, because letters at the sides of a ring are narrow. At the end the light of the cube flows through the word "technology" and over the button: now it is your turn. The same light passes the button once on hover and on keyboard focus. Nobody has to scroll, because everything is visible from the start.
- In the form the cube listens. Every key gives it a push, deleting pushes it back, and it makes a whole turn and lights up with the field and the arrow once the answer is complete. It shakes its head at a mistake. An empty field looks exactly like Figma.

**Accessibility**

- The whole flow works with a keyboard. Focus moves to the next field or button, and a screen reader hears each new slide and error.
- With reduced motion turned on, the cube stands still, nothing slides and pages only fade.
- White text on a bright cube, as in Figma, is hard to read: the contrast goes down to 1.1. The first screen on a phone keeps the design, with a dark shadow behind the letters, which helps but does not reach 4.5:1 everywhere. The ring solves it with the scroll: there every opinion passes on a dark band.
- At the top the opinions float about 3px, also on a phone. After that only the scroll moves the ring. With reduced motion on, the opinions and the cube stand still, and there is no ring.

## Working with Claude Code

- Project rules in [CLAUDE.md](CLAUDE.md) told Claude how to work: match Figma first, measure instead of guess, and test what a visitor does.
- The agents and skills are in the repo too, so a teammate and their Claude start with the same rules. [.claude/README.md](.claude/README.md) says what is shared and what stays personal.
