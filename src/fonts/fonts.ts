import localFont from 'next/font/local'

// Without these ranges the browser shows the default of the file, Condensed Thin.
export const bagoss = localFont({
  src: './bagoss-variable.woff2',
  weight: '200 800',
  declarations: [{ prop: 'font-stretch', value: '60% 160%' }],
  variable: '--font-bagoss',
})

export const sohne = localFont({
  src: './sohne-buch.woff2',
  weight: '400',
  variable: '--font-sohne',
})
