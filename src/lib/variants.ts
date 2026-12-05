import { easeVelvet } from './motion'

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}

export const rise = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: easeVelvet } },
}
