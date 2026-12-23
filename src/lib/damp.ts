export interface DampOptions {
  from: number
  to: number
  speed: number
  seconds: number
}

/** Closes a fixed share of the distance per second, so it looks the same at 60 and 120 frames per second. */
export function damp({ from, to, speed, seconds }: DampOptions): number {
  return from + (to - from) * (1 - Math.exp(-speed * seconds))
}
