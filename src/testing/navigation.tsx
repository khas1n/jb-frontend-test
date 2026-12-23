import type { AnchorHTMLAttributes, FC } from 'react'
import { useMemo, useSyncExternalStore } from 'react'

/** A small browser history that stands in for the router of Next.js in unit tests. */
let entries = ['/']
let position = 0
const listeners = new Set<() => void>()

const update = (change: () => void) => {
  change()
  listeners.forEach((listener) => listener())
}

const router = {
  push: (address: string) =>
    update(() => {
      entries = [...entries.slice(0, position + 1), address]
      position += 1
    }),
  replace: (address: string) =>
    update(() => {
      entries = entries.with(position, address)
    }),
  back: () =>
    update(() => {
      position = Math.max(0, position - 1)
    }),
}

export const getAddress = () => entries[position] ?? '/'

export const getHistory = () => entries

export const pressBrowserBack = router.back

/** Starts a visit at this address, with an empty history. */
export const visit = (address: string) =>
  update(() => {
    entries = [address]
    position = 0
  })

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const useAddress = () => new URL(useSyncExternalStore(subscribe, getAddress), 'http://localhost')

export const useRouter = () => router
export const usePathname = () => useAddress().pathname
export const useSearchParams = () => {
  const { search } = useAddress()
  return useMemo(() => new URLSearchParams(search), [search])
}

interface TestLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  transitionTypes?: string[]
  onNavigate?: () => void
}

export const TestLink: FC<TestLinkProps> = ({ href, transitionTypes, onNavigate, onClick, ...props }) => {
  void transitionTypes // not an attribute of a real link
  return (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault()
        onClick?.(event)
        onNavigate?.()
        router.push(href)
      }}
      {...props}
    />
  )
}
