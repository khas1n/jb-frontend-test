import type { FC, RefObject } from 'react'
import { Fragment } from 'react'

import styles from './opinions.module.css'

const OPINIONS = [
  'WA businesses feel confident about future growth',
  'AI can’t replace creativity',
  'Sales measure true success',
  'Human connection drives WA business',
  'The primary barrier to digital transformation is financial investment',
]

export interface OpinionsProps {
  ref: RefObject<HTMLUListElement | null>
  ringRef: RefObject<HTMLDivElement | null>
}

export const Opinions: FC<OpinionsProps> = ({ ref, ringRef }) => (
  <>
    <ul className={styles.opinions} ref={ref} aria-label="Industry opinions">
      {OPINIONS.map((opinion) => (
        <li key={opinion}>
          <p>
            {opinion.split(' ').map((word, index) => (
              <Fragment key={index}>
                {index > 0 && ' '}
                <span className={styles.word} data-word={word}>
                  {word}
                </span>
              </Fragment>
            ))}
          </p>
        </li>
      ))}
    </ul>
    {/* A copy for the eye only. Screen readers and search engines read the list. */}
    <div className={styles.ring} ref={ringRef} aria-hidden>
      <canvas />
      <canvas className={styles.front} />
    </div>
  </>
)
