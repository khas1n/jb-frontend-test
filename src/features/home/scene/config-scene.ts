/** WCAG 2.2.2 allows at most five seconds for text that moves by itself. */
export const INTRO_DURATION = 1.8
export const IDLE_TURN = { delay: 0.6, duration: 2.4, pause: 4 }

export const SWELL = { voice: 0.035, finale: 0.04 }
/** The cube covers the text, so it only fades while it is still completely behind it. */
export const HIDDEN_FADE = 8
/** In seconds, how far the scene runs behind the scroll. */
export const SCROLL_LAG = { wide: 0.2, phone: 0.3 }
export const LIQUID = { rest: 0.4, extra: 0.6 }

/** The graphics card is slow the first time it draws an effect, so each one is drawn early and almost invisible. */
export const WARM_UP = { frames: 4, opacity: 0.004 }

/** At exactly 1 the browser draws the text in another way, which the warm-up did not cover. */
export const MAX_OPACITY = 0.999
