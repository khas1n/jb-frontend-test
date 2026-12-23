import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import { defineConfig, globalIgnores } from 'eslint/config'

const above = (...folders: string[]) => ({
  group: folders.flatMap((folder) => [`@/${folder}`, `@/${folder}/**`]),
  message: 'Imports go one way: app, features, components, lib (ADR 0006).',
})

const insides = {
  group: ['@/features/*/**', '@/components/*/**'],
  message: 'Import from the index of the folder, not from a file inside it (ADR 0006).',
}

const uiSdk = {
  group: ['@ui-sdk/*'],
  message: 'Import from @/components instead (ADR 0002).',
}

const OWN_FUNCTIONS = [
  'FunctionDeclaration',
  'VariableDeclarator > ArrowFunctionExpression',
  'TSPropertySignature TSFunctionType',
  'TSTypeAliasDeclaration > TSFunctionType',
]

const namedParameters = {
  selector: OWN_FUNCTIONS.map((node) => `${node}[params.length>1]`).join(', '),
  message: 'Take one object with a named interface, so the order of the arguments cannot be mixed up.',
}

export default defineConfig([
  globalIgnores(['.next/**', 'next-env.d.ts', 'brief/**', '.claude/**', 'test-results/**', 'playwright-report/**']),
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-syntax': ['error', namedParameters],
    },
  },
  { files: ['src/app/**'], rules: { 'no-restricted-imports': ['error', { patterns: [insides, uiSdk] }] } },
  {
    files: ['src/features/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: [above('app'), insides, uiSdk] }] },
  },
  {
    files: ['src/components/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: [above('app', 'features'), insides] }] },
  },
  {
    files: ['src/lib/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: [above('app', 'features', 'components'), uiSdk] }] },
  },
])
