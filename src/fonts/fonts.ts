import localFont from 'next/font/local'

// Only the one style of the design. The variable file with every style is five times as large.
export const bagoss = localFont({
  src: './bagoss-regular.woff2',
  weight: '400',
  variable: '--font-bagoss',
})

export const sohne = localFont({
  src: './sohne-buch.woff2',
  weight: '400',
  variable: '--font-sohne',
})
