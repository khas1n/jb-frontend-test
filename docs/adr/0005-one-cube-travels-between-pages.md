# One cube travels between pages with React's ViewTransition

Each page draws its own cube, and all of them have the same transition name. On navigation the browser animates from the old picture to the new one, so it looks like one cube that moves and shrinks. No element has to stay mounted across routes, and a browser without the View Transitions API simply shows the next page.

GSAP keeps the motion inside a page: the turn that follows the scroll, a swipe or a submitted answer.

## Considered Options

- GSAP Flip across routes: needs the cube to live in the layout, outside the pages that place it.
- No transition: every page change would look like a new, unrelated screen.

## Consequences

A fixed background must stay outside `PageTransition`. Its picture would otherwise cover the travelling cube.
