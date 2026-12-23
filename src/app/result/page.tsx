import type { Metadata } from 'next'

import { ResultView } from '@/features/result'

export const metadata: Metadata = { title: 'Your reality check' }

export default function ResultPage() {
  return <ResultView />
}
