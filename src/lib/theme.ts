import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light' | 'system'

// La misma lógica corre inline en index.html antes de pintar, para que no parpadee
const KEY = 'theme'
const COLOR = { dark: '#0B0F14', light: '#F7F8FA' }
const listeners = new Set<() => void>()
const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)')

export function readTheme(): Theme {
  const v = localStorage.getItem(KEY)
  return v === 'light' || v === 'system' ? v : 'dark'
}

/** Tema efectivo: 'system' se resuelve con la preferencia del sistema */
export const isDark = (t: Theme) => t === 'dark' || (t === 'system' && prefersDark().matches)

function apply() {
  const dark = isDark(readTheme())
  document.documentElement.classList.toggle('dark', dark)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? COLOR.dark : COLOR.light)
  listeners.forEach((l) => l())
}

export function setTheme(t: Theme) {
  localStorage.setItem(KEY, t)
  apply()
}

/** Sigue los cambios del sistema cuando el tema es 'system' */
export function initTheme() {
  prefersDark().addEventListener('change', apply)
  apply()
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export const useTheme = () => useSyncExternalStore(subscribe, readTheme)
/** true si se ve oscuro ahora (para componentes de terceros que piden el tema) */
export const useIsDark = () => useSyncExternalStore(subscribe, () => isDark(readTheme()))
