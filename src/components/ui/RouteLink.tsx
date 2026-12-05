import type { AnchorHTMLAttributes, MouseEvent } from 'react'
import { useFold } from '../../lib/fold'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }

/** Link internal yang memicu transisi Box-Fold. Ctrl/Cmd/klik tengah tetap membuka tab baru. */
export function RouteLink({ to, onClick, children, ...rest }: Props) {
  const { go } = useFold()
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(to)
  }
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  )
}
