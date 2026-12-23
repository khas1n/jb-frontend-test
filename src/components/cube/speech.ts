export const SECONDS_PER_CHARACTER = 0.018

const MIN_BEAT_LENGTH = 18

/** Splits a text into beats of a few words, and returns the position where each one ends. */
export function findBeats(text: string): number[] {
  const ends: number[] = []
  let start = 0
  for (const { index, 0: word } of text.matchAll(/\S+/g)) {
    const end = index + word.length
    if (end - start < MIN_BEAT_LENGTH) continue
    ends.push(end)
    start = end
  }

  const lastBeatEnd = text.length
  return [...ends.slice(0, -1), lastBeatEnd]
}

export interface SwayOptions {
  beats: number[]
  character: number
}

/** From -1 to 1. The cube sways to the other side with every beat. */
export function getSway({ beats, character }: SwayOptions): number {
  const beat = beats.findIndex((end) => character < end)
  const end = beats[beat]
  if (character < 0 || end === undefined) return 0

  const start = beats[beat - 1] ?? 0
  const progress = (character - start) / (end - start)
  return Math.sin((beat + progress) * Math.PI)
}
