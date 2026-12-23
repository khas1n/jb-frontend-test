import type { FC } from 'react'
import Link from 'next/link'

import { Button } from '@/components/button'
import { PageTransition } from '@/components/page-transition'

import { HomeStage } from './home-stage'
import styles from './home.module.css'

export const HomeView: FC = () => (
  <PageTransition>
    <HomeStage>
      <h1 className={styles.title}>
        Compare your thoughts on <span className={styles.highlight}>technology</span> with current industry opinions.
      </h1>
      <div className={styles.action}>
        <Button render={<Link href="/walkthrough" transitionTypes={['forward']} />}>Get a reality check</Button>
      </div>
    </HomeStage>
  </PageTransition>
)
