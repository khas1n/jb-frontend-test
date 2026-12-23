# Folders by feature

This replaces ADR 0001. Feature-Sliced Design has its own words for each folder, and an app with four screens does not need them. We now use the folders that most Next.js projects have: `app` for the routes, `features` for each screen and for the answers, `components` for what several screens share, and `lib` for functions without a screen.

Imports still go one way: `app`, `features`, `components`, `lib`. Each feature and each component is one folder with its styles, tests and settings beside it, and an `index.ts` that names what others may import. Files inside the same folder import each other directly, because a detour through their own index makes a circle. ESLint checks the direction and the use of the index.

## Considered Options

- Keep Feature-Sliced Design: it works, but a new developer has to learn its layers first.
- One `index.ts` for all components: shorter imports, but one button could then load the code of the cube.
