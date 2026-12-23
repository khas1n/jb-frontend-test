# Working on this code with Claude Code

Everything here is shared, so two people who use Claude get the same rules, reviews and way of working. Someone who works without Claude can follow the same steps by hand.

| Shared in the repo                         | Personal, stays on your computer         |
| ------------------------------------------ | ---------------------------------------- |
| `CLAUDE.md`: the rules for the code        | `.claude/settings.local.json`            |
| `.claude/agents`: who does which job       | `.mcp.json`: your own connections        |
| `.claude/skills`: knowledge for one task   | API keys, always outside the project     |
| `docs/adr`: why something is the way it is | Notes about yourself, in Claude's memory |

## How to use it

Open the project in Claude Code. It reads [CLAUDE.md](../CLAUDE.md) by itself, which says what each agent does and which skill belongs to each step. You can also ask for one by name, for example "let the reviewer look at this diff" or `/grilling`.

## Where the skills come from

`skills-lock.json` has the exact version of most of them.

- [emilkowalski/skills](https://github.com/emilkowalski/skills), MIT: `animate`, `animation-performance`, `apple-design`, `break-ui`, `emil-design-eng`, `find-animation-opportunities`, `fix-layout-shift`, `interrupt-ui`, `mobile-native`, `review-animations`
- [mattpocock/skills](https://github.com/mattpocock/skills), MIT: `diagnosing-bugs`, `domain-modeling`, `grill-with-docs`, `grilling`, `tdd`
- ui-sdk, Apache 2.0: `ui-sdk`

The licence texts are in [skills/licenses](skills/licenses).
