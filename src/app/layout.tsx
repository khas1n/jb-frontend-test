import type { Metadata, Viewport } from 'next'

import { KeyboardSupport } from '@/components/keyboard-support'
import { TransitionClicks } from '@/components/page-transition'
import { AnswersProvider } from '@/features/answers'
import { bagoss, sohne } from '@/fonts/fonts'

import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Juicebox: Get a reality check', template: '%s | Juicebox' },
  description: 'Compare your thoughts on technology with current industry opinions.',
  openGraph: { type: 'website', siteName: 'Juicebox' },
}

export const viewport: Viewport = {
  themeColor: '#0c0d10',
  viewportFit: 'cover',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${bagoss.variable} ${sohne.variable}`}>
      <body>
        <KeyboardSupport />
        <TransitionClicks />
        <AnswersProvider>{children}</AnswersProvider>
      </body>
    </html>
  )
}
