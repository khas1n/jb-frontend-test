import type { Opinion } from './scene-opinions'

/** Where a letter stands in the design, in pixels from the center of the cube. */
interface LetterHome {
  letter: string
  homeX: number
  homeY: number
  fontSize: number
}

export type Word = LetterHome[]

interface FindLetterHomesOptions {
  opinion: Opinion
  list: HTMLElement
}

export function findLetterHomes({ opinion, list }: FindLetterHomesOptions): Word[] {
  const { element, words } = opinion
  // The intro may be moving and scaling the opinion right now.
  const box = element.getBoundingClientRect()
  const undoScale = element.offsetWidth / box.width
  const fontSize = parseFloat(getComputedStyle(element).fontSize)
  const range = document.createRange()

  return words.map(({ element: word }) => {
    const text = word.firstChild
    if (!text) return []
    return Array.from(text.textContent ?? '', (letter, index) => {
      range.setStart(text, index)
      range.setEnd(text, index + 1)
      const { left, top, width, height } = range.getBoundingClientRect()
      return {
        letter,
        fontSize,
        homeX: (left + width / 2 - box.left) * undoScale + element.offsetLeft - list.offsetWidth / 2,
        homeY: (top + height / 2 - box.top) * undoScale + element.offsetTop - list.offsetHeight / 2,
      }
    })
  })
}

/** Every width and place here is in turns: 1 is once around the ring. */
interface RingLetter extends LetterHome {
  opinionIndex: number
  place: number
  /** In em, from the middle of the band. */
  lineOffset: number
}

interface OpinionPlace {
  middle: number
  halfWidth: number
}

export interface RingText {
  letters: RingLetter[]
  opinionPlaces: OpinionPlace[]
  /** Above 1 when the text is longer than the ring. */
  length: number
}

interface LayOutRingTextOptions {
  opinions: Word[][]
  getLetterWidth: (letter: string) => number
  minSpace: number
}

/** A longer opinion gets two lines, because the letters at the sides of the ring are too narrow to read. */
const MAX_LINE_WIDTH = 0.24
const LINE_HEIGHT = 1.35

/** Gives every letter its place on the ring, with equal spaces between the opinions. */
export function layOutRingText({ opinions, getLetterWidth, minSpace }: LayOutRingTextOptions): RingText {
  const wordSpace = getLetterWidth(' ')
  const getWordWidth = (word: Word) => word.reduce((width, { letter }) => width + getLetterWidth(letter), 0)
  const getLineWidth = (line: Word[]) =>
    line.reduce((width, word) => width + getWordWidth(word), (line.length - 1) * wordSpace)
  const getLongestLine = (lines: Word[][]) => Math.max(...lines.map(getLineWidth))

  const breakIntoLines = (words: Word[]) => {
    if (getLineWidth(words) <= MAX_LINE_WIDTH) return [words]
    const breaks = words.slice(1).map((_, index) => [words.slice(0, index + 1), words.slice(index + 1)])
    return breaks.reduce((best, lines) => (getLongestLine(lines) < getLongestLine(best) ? lines : best), [words])
  }

  const linesPerOpinion = opinions.map(breakIntoLines)
  const textWidth = linesPerOpinion.reduce((width, lines) => width + getLongestLine(lines), 0)
  const space = Math.max(minSpace, (1 - textWidth) / opinions.length)

  const letters: RingLetter[] = []
  let opinionStart = 0
  const opinionPlaces = linesPerOpinion.map((lines, opinionIndex) => {
    const halfWidth = getLongestLine(lines) / 2
    const middle = opinionStart + halfWidth
    opinionStart = middle + halfWidth + space

    lines.forEach((line, lineIndex) => {
      const lineOffset = (lineIndex - (lines.length - 1) / 2) * LINE_HEIGHT
      let place = middle - getLineWidth(line) / 2
      for (const word of line) {
        for (const home of word) {
          const width = getLetterWidth(home.letter)
          letters.push({ ...home, opinionIndex, lineOffset, place: place + width / 2 })
          place += width
        }
        place += wordSpace
      }
    })
    return { middle, halfWidth }
  })

  return { letters, opinionPlaces, length: textWidth + space * opinions.length }
}
