import { Suspense } from 'react'
import type { Metadata } from 'next'

import { FormView } from '@/features/form'

export const metadata: Metadata = { title: 'Your details' }

export default function FormPage() {
  return (
    // FormView reads the query, which is unknown at build time.
    <Suspense>
      <FormView />
    </Suspense>
  )
}
