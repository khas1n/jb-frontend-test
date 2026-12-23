import type { FC } from 'react'
import Link from 'next/link'

import { Button } from '@/components/button'
import { Logo } from '@/components/icons'

import styles from './not-found.module.css'

export const NotFoundView: FC = () => (
  <main className={styles.screen}>
    <Logo />
    <h1 className={styles.message}>This page does not exist.</h1>
    <div className={styles.action}>
      <Button variant="light" render={<Link href="/" />}>
        Go to the home page
      </Button>
    </div>
  </main>
)
