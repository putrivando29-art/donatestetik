import { useSyncExternalStore } from 'react'

const reducedQuery = '(prefers-reduced-motion: reduce)'
const fineQuery = '(pointer: fine)'

function subscribeTo(query: string) {
  return (cb: () => void) => {
    const mq = window.matchMedia(query)
    mq.addEventListener('change', cb)
    return () => mq.removeEventListener('change', cb)
  }
}

export const prefersReducedMotion = () => window.matchMedia(reducedQuery).matches

export function useReducedMotion() {
  return useSyncExternalStore(subscribeTo(reducedQuery), prefersReducedMotion, () => false)
}

export function useFinePointer() {
  return useSyncExternalStore(subscribeTo(fineQuery), () => window.matchMedia(fineQuery).matches, () => false)
}

export const easeVelvet = [0.22, 1, 0.36, 1] as const
