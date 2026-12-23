import type { Metadata } from 'next'

import { FormView } from '@/features/form'

export const metadata: Metadata = { title: 'Your details' }

export default function FormPage() {
  return <FormView />
}
