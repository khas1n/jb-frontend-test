# How the home scene works

One idea carries it: **the scroll is a number from 0 to 1, and everything on the screen follows from it.** Nothing starts its own animation halfway, so scrolling back plays the same scene backwards.

In every frame `home-scene.ts` does three steps:

1. **Read.** `scene-frame.ts` turns the scroll, the intro and the mouse into one `SceneFrame`: how far the ring is formed, how strongly the cube glows, how far the light has reached the button.
2. **Draw.** The cube, the opinions (`scene-opinions.ts`) and the ring each draw themselves from that frame.
3. **Hand over.** A few values go to CSS variables, for the title and the button.

## Where to change what

| I want to change                         | File                                   |
| ---------------------------------------- | -------------------------------------- |
| the rhythm: what happens when            | `STORY` in `scene-frame.ts`            |
| speed, delay and strength                | `config-scene.ts`                      |
| the length of the scroll                 | `--scroll-length` in `home.module.css` |
| the size and tilt of the ring            | the constants in `opinion-ring.ts`     |
| when an opinion breaks into two lines    | `ring-letters.ts`                      |
| how a letter moves, fades and disappears | `ring-geometry.ts`                     |
| the colours of the letters and the band  | `ring-canvas.ts`                       |

## The ring

Every letter has two places: its home in the design and its place on the ring. The scroll first moves it from one to the other, and then turns the ring.

1. `ring-letters.ts` reads where each letter stands in the page, and gives it a place on the ring.
2. `ring-geometry.ts` calculates how a letter looks on its way, and the 3D of the ring.
3. `ring-canvas.ts` draws it. A canvas, because moving more than 200 elements made a phone lag.
4. `opinion-ring.ts` connects these steps.

The canvas is only for the eye. The normal list of opinions stays in the page for screen readers and search engines. With reduced motion, the scene does not run at all.
