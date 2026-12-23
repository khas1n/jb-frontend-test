import type { Metadata } from 'next'

import { WalkthroughView } from '@/features/walkthrough'

export const metadata: Metadata = { title: 'How it works' }

export default function WalkthroughPage() {
  return <WalkthroughView />
}
