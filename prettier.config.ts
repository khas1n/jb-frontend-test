import type { Config } from 'prettier'

const config: Config = {
  printWidth: 120,
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  bracketSameLine: true,
  plugins: ['@ianvs/prettier-plugin-sort-imports'],
  importOrder: ['^react$', '^next(/.*)?$', '<THIRD_PARTY_MODULES>', '', '^@/', '', '^[./]'],
}

export default config
